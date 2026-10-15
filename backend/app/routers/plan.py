from fastapi import APIRouter, HTTPException
from ..schemas.plan import DayPlan, PlanRequest, PlanResponse, RouteOption
from ..services.geocoding import resolve_city_coordinates
from ..services.geoapify import (
    GeoapifyConfigError,
    GeoapifyUpstreamError,
    fetch_places,
)
from ..services.landmarks import fetch_landmark_places
from ..services.localization import language_for_country
from ..services.routing import (
    build_practical_route,
    build_route_metrics,
    is_cafe_stop,
    is_restaurant_stop,
    is_support_stop,
    nearest_neighbor_route,
)
from ..services.weather import WeatherUpstreamError, fetch_weather

router = APIRouter(prefix="/api", tags=["plan"])


def merge_places(primary_places, landmark_places):
    merged = []
    seen = set()

    for place in landmark_places + primary_places:
        key = (place.name.casefold(), round(place.lat, 5), round(place.lon, 5))
        if key in seen:
            continue
        seen.add(key)
        merged.append(place)

    return merged


def split_route_by_days(route, days, weather):
    if not route:
        return []

    day_count = max(1, min(days, len(route)))
    base_size, remainder = divmod(len(route), day_count)
    day_plans = []
    start = 0

    for index in range(day_count):
        chunk_size = base_size + (1 if index < remainder else 0)
        end = start + chunk_size
        day_route = route[start:end]
        weather_summary = weather[index] if index < len(weather) else None
        day_plans.append(
            DayPlan(
                day=index + 1,
                places=day_route,
                metrics=build_route_metrics(day_route),
                weather=weather_summary,
            )
        )
        start = end

    return day_plans


def _has_any_interest(interests, accepted_values):
    normalized_interests = [interest.strip().lower() for interest in interests or []]
    return any(interest in accepted_values for interest in normalized_interests)


def _can_swap_out(place, day_places, wants_cafe, wants_restaurant):
    if wants_cafe and is_cafe_stop(place):
        if sum(1 for item in day_places if is_cafe_stop(item)) <= 1:
            return False
    if wants_restaurant and is_restaurant_stop(place):
        if sum(1 for item in day_places if is_restaurant_stop(item)) <= 1:
            return False
    return True


def rebalance_daily_support_stops(day_plans, interests):
    wants_cafe = _has_any_interest(interests, {"cafe", "cafes", "kafe", "kahve", "coffee"})
    wants_restaurant = _has_any_interest(
        interests, {"restaurant", "restaurants", "restoran", "yemek", "food"}
    )

    if len(day_plans) < 2 or (not wants_cafe and not wants_restaurant):
        return day_plans

    for predicate, enabled in ((is_cafe_stop, wants_cafe), (is_restaurant_stop, wants_restaurant)):
        if not enabled:
            continue

        while True:
            target_index = next(
                (
                    index
                    for index, day_plan in enumerate(day_plans)
                    if not any(predicate(place) for place in day_plan.places)
                ),
                None,
            )
            if target_index is None:
                break

            donor_index = next(
                (
                    index
                    for index, day_plan in enumerate(day_plans)
                    if sum(1 for place in day_plan.places if predicate(place)) > 1
                ),
                None,
            )
            if donor_index is None:
                break

            donor_day = day_plans[donor_index]
            target_day = day_plans[target_index]

            donor_place_index = next(
                (
                    index
                    for index in range(len(donor_day.places) - 1, -1, -1)
                    if predicate(donor_day.places[index])
                ),
                None,
            )
            target_swap_index = next(
                (
                    index
                    for index in range(len(target_day.places) - 1, -1, -1)
                    if _can_swap_out(
                        target_day.places[index], target_day.places, wants_cafe, wants_restaurant
                    )
                ),
                None,
            )

            if donor_place_index is None or target_swap_index is None:
                break

            donor_place = donor_day.places[donor_place_index]
            target_place = target_day.places[target_swap_index]
            donor_day.places[donor_place_index] = target_place
            target_day.places[target_swap_index] = donor_place

    for day_plan in day_plans:
        day_plan.metrics = build_route_metrics(day_plan.places)

    return day_plans


def build_route_option(label, route, days, weather, interests):
    day_plans = split_route_by_days(route, days, weather)
    day_plans = rebalance_daily_support_stops(day_plans, interests)
    rebalanced_route = [place for day_plan in day_plans for place in day_plan.places]

    return RouteOption(
        label=label,
        route=rebalanced_route,
        day_plans=day_plans,
        metrics=build_route_metrics(rebalanced_route),
    )


def place_key(place):
    return (place.name.casefold(), round(place.lat, 5), round(place.lon, 5))


def extend_route_with_candidates(route, candidates, target_count):
    if len(route) >= target_count:
        return route

    selected_keys = {place_key(place) for place in route}
    remaining = [place for place in candidates if place_key(place) not in selected_keys]

    remaining.sort(
        key=lambda place: (
            0 if place.is_landmark else 1,
            -(place.score or 0),
            place.name.casefold(),
        )
    )

    return route + remaining[: max(0, target_count - len(route))]


def _is_support_interest(interest):
    return interest.strip().lower() in {
        "cafe",
        "cafes",
        "kafe",
        "kahve",
        "coffee",
        "restaurant",
        "restaurants",
        "restoran",
        "yemek",
        "food",
        "bar",
        "bars",
        "nightlife",
    }


def _only_support_requested(interests):
    normalized_interests = [interest.strip().lower() for interest in interests or []]
    return bool(normalized_interests) and all(
        _is_support_interest(interest) for interest in normalized_interests
    )


def _rank_core_place(place):
    return (
        0 if place.is_landmark else 1,
        -(place.score or 0),
        place.name.casefold(),
    )


def build_alternative_candidate_pool(primary_route, alternative_places, target_count, interests):
    if _only_support_requested(interests):
        return alternative_places[:]

    alternative_main_places = [
        place for place in alternative_places if not is_support_stop(place)
    ]
    min_main_count = min(target_count, max(1, round(target_count * 0.7)))

    if len(alternative_main_places) >= min_main_count:
        return alternative_places[:]

    primary_core_places = sorted(
        [place for place in primary_route if not is_support_stop(place)],
        key=_rank_core_place,
    )
    max_primary_overlap = max(1, target_count // 3)
    needed_core_places = min_main_count - len(alternative_main_places)
    borrowed_primary_places = primary_core_places[: min(max_primary_overlap, needed_core_places)]

    candidate_pool = alternative_places[:]
    existing_keys = {place_key(place) for place in candidate_pool}
    for place in borrowed_primary_places:
        if place_key(place) in existing_keys:
            continue
        existing_keys.add(place_key(place))
        candidate_pool.append(place)

    return candidate_pool


def balance_alternative_route(route, candidates, target_count, interests):
    if _only_support_requested(interests):
        return extend_route_with_candidates(route, candidates, target_count)

    max_support_count = max(1, target_count - max(1, round(target_count * 0.7)))
    balanced_route = []
    support_count = 0

    for place in route:
        if is_support_stop(place):
            if support_count >= max_support_count:
                continue
            support_count += 1
        balanced_route.append(place)

    selected_keys = {place_key(place) for place in balanced_route}
    remaining = [
        place for place in candidates if place_key(place) not in selected_keys
    ]
    remaining.sort(
        key=lambda place: (
            1 if is_support_stop(place) else 0,
            *_rank_core_place(place),
        )
    )

    for place in remaining:
        if len(balanced_route) >= target_count:
            break
        if is_support_stop(place):
            if support_count >= max_support_count:
                continue
            support_count += 1
        balanced_route.append(place)

    return balanced_route


@router.post("/plan", response_model=PlanResponse)
def create_plan(req: PlanRequest):
    if not req.city:
        raise HTTPException(status_code=400, detail="city is required")

    try:
        lat, lon = resolve_city_coordinates(req.city, req.country, req.district)
        language = req.ui_language if req.ui_language in ("tr", "en") else language_for_country(req.country or "")
        places = fetch_places(
            lat=lat,
            lon=lon,
            radius_m=req.radius_m,
            interests=req.interests,
            limit=30,
            language=language,
        )
        landmark_places = fetch_landmark_places(
            city=req.city,
            country=req.country,
            center_lat=lat,
            center_lon=lon,
            radius_m=req.radius_m,
            district=req.district,
            language=language,
        )
        places = merge_places(places, landmark_places)
    except GeoapifyConfigError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except GeoapifyUpstreamError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    try:
        weather = fetch_weather(lat=lat, lon=lon, days=req.days, start_date=req.start_date, language=language)
    except WeatherUpstreamError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    selected_places, alternative_places = build_practical_route(
        places, req.interests, req.days, req.intensity, weather, req.start_date
    )
    route = nearest_neighbor_route(selected_places)
    primary_label = "Main Route" if language == "en" else "Ana Rota"
    alt_label = "Alternative Route" if language == "en" else "Alternatif Rota"
    primary_option = build_route_option(primary_label, route, req.days, weather, req.interests)
    alternatives = []

    if len(alternative_places) > 2:
        target_alternative_stops = min(len(route), len(alternative_places))
        alternative_candidate_pool = build_alternative_candidate_pool(
            route,
            alternative_places,
            target_alternative_stops,
            req.interests,
        )
        alternative_selected, _ = build_practical_route(
            alternative_candidate_pool,
            req.interests,
            req.days,
            req.intensity,
            weather,
            req.start_date,
        )
        target_alternative_stops = min(len(route), len(alternative_candidate_pool))
        alternative_selected = balance_alternative_route(
            alternative_selected,
            alternative_candidate_pool,
            target_alternative_stops,
            req.interests,
        )
        alternative_route = nearest_neighbor_route(alternative_selected)
        primary_signature = [place_key(place) for place in route]
        alternative_signature = [place_key(place) for place in alternative_route]
        if alternative_signature != primary_signature:
            alternatives.append(
                build_route_option(alt_label, alternative_route, req.days, weather, req.interests)
            )

    return PlanResponse(
        start_date=req.start_date,
        intensity=req.intensity,
        places=selected_places,
        unused_places=alternative_places,
        route=primary_option.route,
        day_plans=primary_option.day_plans,
        metrics=primary_option.metrics,
        alternatives=alternatives,
        weather=weather,
    )
