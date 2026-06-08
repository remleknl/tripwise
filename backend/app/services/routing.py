from datetime import datetime
from math import radians, sin, cos, sqrt, atan2
from typing import List, Optional, Tuple
from ..schemas.plan import Place, RouteMetrics, WeatherSummary

INTENSITY_PRESETS = {
    "relaxed": {
        "max_leg_km": 1.2,
        "main_stops_per_day": 3,
        "total_stops_per_day": 4,
        "total_minutes_per_day": 300,
        "support_minutes_per_day": 150,
        "support_stops_per_day": 1,
        "landmarks_per_day": 1,
    },
    "balanced": {
        "max_leg_km": 1.5,
        "main_stops_per_day": 5,
        "total_stops_per_day": 6,
        "total_minutes_per_day": 480,
        "support_minutes_per_day": 180,
        "support_stops_per_day": 1,
        "landmarks_per_day": 2,
    },
    "packed": {
        "max_leg_km": 1.8,
        "main_stops_per_day": 6,
        "total_stops_per_day": 8,
        "total_minutes_per_day": 600,
        "support_minutes_per_day": 240,
        "support_stops_per_day": 2,
        "landmarks_per_day": 3,
    },
}

DAY_CODES = ["mo", "tu", "we", "th", "fr", "sa", "su"]

def haversine_km(a: Place, b: Place) -> float:
    R = 6371.0
    lat1, lon1 = radians(a.lat), radians(a.lon)
    lat2, lon2 = radians(b.lat), radians(b.lon)
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    x = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    return 2 * R * atan2(sqrt(x), sqrt(1 - x))

def nearest_neighbor_route(places: List[Place]) -> List[Place]:
    return nearest_neighbor_route_from_index(places, 0)


def nearest_neighbor_route_from_index(places: List[Place], start_index: int) -> List[Place]:
    if not places:
        return []
    normalized_index = max(0, min(start_index, len(places) - 1))
    start_place = places[normalized_index]
    remaining = places[:normalized_index] + places[normalized_index + 1 :]
    route = [start_place]

    while remaining:
        last = route[-1]
        nxt = min(remaining, key=lambda p: haversine_km(last, p))
        route.append(nxt)
        remaining.remove(nxt)
    return route


def place_quality(place: Place) -> float:
    base_score = place.score if place.score is not None else 50.0
    return min(100.0, base_score + (20 if place.is_landmark else 0))


def travel_day_code(travel_date: Optional[str]) -> Optional[str]:
    if not travel_date:
        return None

    try:
        parsed = datetime.strptime(travel_date, "%Y-%m-%d")
    except ValueError:
        return None

    return DAY_CODES[parsed.weekday()]


def _expand_day_token(token: str) -> List[str]:
    normalized = token.strip().lower()
    if normalized not in DAY_CODES:
        return []
    return [normalized]


def _days_from_segment(day_text: str) -> List[str]:
    matched_days: List[str] = []
    segments = [segment.strip() for segment in day_text.split(",") if segment.strip()]

    for segment in segments:
        if "-" in segment:
            start_token, end_token = [part.strip().lower() for part in segment.split("-", 1)]
            if start_token in DAY_CODES and end_token in DAY_CODES:
                start_index = DAY_CODES.index(start_token)
                end_index = DAY_CODES.index(end_token)
                if start_index <= end_index:
                    matched_days.extend(DAY_CODES[start_index : end_index + 1])
                else:
                    matched_days.extend(DAY_CODES[start_index:] + DAY_CODES[: end_index + 1])
            continue

        matched_days.extend(_expand_day_token(segment))

    deduped_days = []
    for day in matched_days:
        if day not in deduped_days:
            deduped_days.append(day)
    return deduped_days


def opening_hours_match(place: Place, travel_date: Optional[str]) -> Optional[bool]:
    if not place.opening_hours or not travel_date:
        return None

    opening_hours = place.opening_hours.strip().lower()
    if not opening_hours:
        return None
    if "24/7" in opening_hours:
        return True

    target_day = travel_day_code(travel_date)
    if not target_day:
        return None

    matched_segment = False
    for raw_segment in opening_hours.split(";"):
        segment = raw_segment.strip()
        if not segment:
            continue

        parts = segment.split(" ", 1)
        if len(parts) == 1:
            continue

        days_part, details_part = parts[0], parts[1].strip()
        if target_day not in _days_from_segment(days_part):
            continue

        matched_segment = True
        if "off" in details_part or "closed" in details_part:
            return False
        if any(char.isdigit() for char in details_part):
            return True
        if "open" in details_part:
            return True

    if matched_segment:
        return False

    return None


def opening_hours_adjustment(place: Place, travel_date: Optional[str]) -> float:
    match = opening_hours_match(place, travel_date)
    if match is None:
        return 0.0
    if match:
        return 10.0
    return -35.0


def weather_sensitive_tokens(weather: List[WeatherSummary]) -> str:
    return " ".join((item.label or "").strip().lower() for item in weather or [])


def weather_adjustment(place: Place, weather: List[WeatherSummary]) -> float:
    if not weather:
        return 0.0

    kinds = (place.kinds or "").lower()
    weather_text = weather_sensitive_tokens(weather)
    has_precipitation = any(
        token in weather_text
        for token in ["yagmur", "saganak", "kar", "ciseleme", "firtina"]
    )
    has_clear_weather = any(
        token in weather_text
        for token in ["acik", "parcali bulutlu", "cogunlukla acik"]
    )

    is_outdoor = any(
        token in kinds
        for token in ["park", "natural", "beach", "garden", "camp", "picnic", "viewpoint", "forest"]
    )
    is_indoor = any(
        token in kinds
        for token in ["museum", "gallery", "place_of_worship", "building", "theatre", "cinema"]
    )
    is_support = any(token in kinds for token in ["cafe", "restaurant", "bar"])
    is_generic_historic = any(token in kinds for token in ["heritage", "historic", "tourism.sights"])

    adjustment = 0.0

    if has_precipitation:
        if is_outdoor:
            adjustment -= 28.0
        if is_indoor:
            adjustment += 16.0
        if is_support:
            adjustment += 8.0
        if is_generic_historic and not is_indoor:
            adjustment -= 8.0
    elif has_clear_weather:
        if is_outdoor:
            adjustment += 8.0
        if is_indoor and not is_support:
            adjustment += 2.0

    return adjustment


def place_priority(
    place: Place,
    weather: List[WeatherSummary] = None,
    travel_date: Optional[str] = None,
) -> float:
    return (
        place_quality(place)
        + weather_adjustment(place, weather or [])
        + opening_hours_adjustment(place, travel_date)
    )


def quality_weighted_route(
    places: List[Place],
    start_index: int = 0,
    weather: List[WeatherSummary] = None,
    travel_date: Optional[str] = None,
) -> List[Place]:
    if not places:
        return []

    normalized_index = max(0, min(start_index, len(places) - 1))
    start_place = places[normalized_index]
    remaining = places[:normalized_index] + places[normalized_index + 1 :]
    route = [start_place]

    while remaining:
        last = route[-1]

        def candidate_cost(candidate: Place) -> float:
            distance = haversine_km(last, candidate)
            quality_bonus = place_priority(candidate, weather, travel_date) / 100
            return distance - (quality_bonus * 0.35)

        nxt = min(remaining, key=candidate_cost)
        route.append(nxt)
        remaining.remove(nxt)

    return route


def is_support_stop(place: Place) -> bool:
    kinds = (place.kinds or "").lower()
    return "cafe" in kinds or "restaurant" in kinds or "bar" in kinds


def is_cafe_stop(place: Place) -> bool:
    kinds = (place.kinds or "").lower()
    return "cafe" in kinds or "coffee" in kinds


def is_restaurant_stop(place: Place) -> bool:
    kinds = (place.kinds or "").lower()
    return "restaurant" in kinds


def _interest_is_support(interest: str) -> bool:
    normalized = interest.strip().lower()
    return normalized in {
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


def _has_cafe_interest(interests: List[str]) -> bool:
    return any(
        interest in {"cafe", "cafes", "kafe", "kahve", "coffee"}
        for interest in interests
    )


def _has_restaurant_interest(interests: List[str]) -> bool:
    return any(
        interest in {"restaurant", "restaurants", "restoran", "yemek", "food"}
        for interest in interests
    )


def _best_compact_route(
    places: List[Place],
    weather: List[WeatherSummary] = None,
    travel_date: Optional[str] = None,
) -> List[Place]:
    if len(places) <= 2:
        return places

    landmark_indexes = [index for index, place in enumerate(places) if place.is_landmark]
    if landmark_indexes:
        start_index = max(
            landmark_indexes, key=lambda index: place_priority(places[index], weather, travel_date)
        )
        return quality_weighted_route(places, start_index, weather, travel_date)

    def compactness(index: int) -> float:
        origin = places[index]
        distances = sorted(haversine_km(origin, candidate) for candidate in places if candidate != origin)
        quality_bonus = place_priority(origin, weather, travel_date) / 25
        return sum(distances[: min(4, len(distances))]) - quality_bonus

    start_index = min(range(len(places)), key=compactness)
    return quality_weighted_route(places, start_index, weather, travel_date)


def _trim_route_by_limits(
    route: List[Place],
    max_stops: int,
    max_total_minutes: int,
    max_leg_km: float,
    max_landmarks: int = None,
) -> List[Place]:
    selected: List[Place] = []
    landmark_count = 0

    for place in route:
        if len(selected) >= max_stops:
            break
        if max_landmarks is not None and place.is_landmark and landmark_count >= max_landmarks:
            continue

        if selected:
            allowed_leg_km = max_leg_km * 2.6 if place.is_landmark or selected[-1].is_landmark else max_leg_km
            if haversine_km(selected[-1], place) > allowed_leg_km:
                continue

        candidate_route = selected + [place]
        if selected and build_route_metrics(candidate_route).estimated_total_minutes > max_total_minutes:
            continue

        selected.append(place)
        if place.is_landmark:
            landmark_count += 1

    return selected


def _insert_support_stops(
    route: List[Place],
    support_candidates: List[Place],
    max_support_stops: int,
    weather: List[WeatherSummary] = None,
    travel_date: Optional[str] = None,
) -> List[Place]:
    if not route or max_support_stops <= 0:
        return route

    selected_support: List[Place] = []
    remaining = support_candidates[:]

    while remaining and len(selected_support) < max_support_stops:
        def support_score(candidate: Place) -> float:
            nearest_route_distance = min(haversine_km(candidate, stop) for stop in route)
            nearest_support_distance = (
                min(haversine_km(candidate, stop) for stop in selected_support)
                if selected_support
                else 0
            )
            # Penalize duplicate cafes clustered on top of each other.
            duplicate_penalty = 0.8 if selected_support and nearest_support_distance < 0.25 else 0
            quality_bonus = place_priority(candidate, weather, travel_date) / 100
            return nearest_route_distance + duplicate_penalty - (quality_bonus * 0.4)

        best = min(remaining, key=support_score)
        if min(haversine_km(best, stop) for stop in route) > 0.9:
            break
        selected_support.append(best)
        remaining.remove(best)

    if not selected_support:
        return route

    route_with_support = route[:]
    for support in selected_support:
        insert_at = min(range(len(route_with_support)), key=lambda index: haversine_km(support, route_with_support[index]))
        route_with_support.insert(insert_at + 1, support)

    return quality_weighted_route(route_with_support, weather=weather, travel_date=travel_date)


def _select_support_candidates(
    route: List[Place],
    candidates: List[Place],
    max_count: int,
    weather: List[WeatherSummary] = None,
    travel_date: Optional[str] = None,
    selected_support: Optional[List[Place]] = None,
) -> List[Place]:
    if not route or max_count <= 0 or not candidates:
        return []

    picked: List[Place] = []
    selected_support = selected_support or []
    remaining = candidates[:]

    while remaining and len(picked) < max_count:
        def support_score(candidate: Place) -> float:
            nearest_route_distance = min(haversine_km(candidate, stop) for stop in route)
            nearest_support_distance = (
                min(haversine_km(candidate, stop) for stop in selected_support + picked)
                if selected_support or picked
                else 0
            )
            duplicate_penalty = 0.8 if (selected_support or picked) and nearest_support_distance < 0.25 else 0
            quality_bonus = place_priority(candidate, weather, travel_date) / 100
            return nearest_route_distance + duplicate_penalty - (quality_bonus * 0.4)

        best = min(remaining, key=support_score)
        if min(haversine_km(best, stop) for stop in route) > 0.9:
            break
        picked.append(best)
        remaining.remove(best)

    return picked


def _merge_support_stops(
    route: List[Place],
    support_stops: List[Place],
    weather: List[WeatherSummary] = None,
    travel_date: Optional[str] = None,
) -> List[Place]:
    if not support_stops:
        return route

    route_with_support = route[:]
    for support in support_stops:
        insert_at = min(range(len(route_with_support)), key=lambda index: haversine_km(support, route_with_support[index]))
        route_with_support.insert(insert_at + 1, support)

    return quality_weighted_route(route_with_support, weather=weather, travel_date=travel_date)


def build_practical_route(
    places: List[Place],
    interests: List[str],
    days: int,
    intensity: str = "balanced",
    weather: List[WeatherSummary] = None,
    travel_date: Optional[str] = None,
) -> Tuple[List[Place], List[Place]]:
    if not places:
        return [], []

    normalized_interests = [interest.strip().lower() for interest in interests or []]
    only_support_requested = bool(normalized_interests) and all(
        _interest_is_support(interest) for interest in normalized_interests
    )

    support_candidates = sorted(
        [place for place in places if is_support_stop(place)],
        key=lambda place: place_priority(place, weather, travel_date),
        reverse=True,
    )
    main_candidates = sorted(
        [place for place in places if not is_support_stop(place)],
        key=lambda place: place_priority(place, weather, travel_date),
        reverse=True,
    )

    day_count = max(1, days)
    preset = INTENSITY_PRESETS.get((intensity or "balanced").strip().lower(), INTENSITY_PRESETS["balanced"])
    max_leg_km = preset["max_leg_km"]
    max_total_minutes = day_count * preset["total_minutes_per_day"]
    max_landmarks = min(day_count * preset["landmarks_per_day"], 6)
    cafe_target = day_count if day_count > 1 and _has_cafe_interest(normalized_interests) else 0
    restaurant_target = (
        day_count if day_count > 1 and _has_restaurant_interest(normalized_interests) else 0
    )
    support_targets = cafe_target + restaurant_target
    max_total_stops = min(day_count * preset["total_stops_per_day"], 15)

    if only_support_requested:
        route_candidates = _best_compact_route(support_candidates or places, weather, travel_date)
        max_stops = min(
            max(day_count * max(2, preset["support_stops_per_day"] + 1), support_targets),
            8,
        )
        selected = _trim_route_by_limits(
            route_candidates,
            max_stops,
            day_count * preset["support_minutes_per_day"],
            max_leg_km,
            max_landmarks=0,
        )
    else:
        route_candidates = _best_compact_route(main_candidates or places, weather, travel_date)
        total_support_budget = max(day_count * preset["support_stops_per_day"], support_targets)
        max_main_stops = min(
            max(1, max_total_stops - total_support_budget),
            day_count * preset["main_stops_per_day"],
            12,
        )
        selected = _trim_route_by_limits(
            route_candidates,
            max_main_stops,
            max_total_minutes,
            max_leg_km,
            max_landmarks=max_landmarks,
        )
        guaranteed_supports: List[Place] = []
        if cafe_target:
            guaranteed_supports.extend(
                _select_support_candidates(
                    selected,
                    [place for place in support_candidates if is_cafe_stop(place)],
                    cafe_target,
                    weather=weather,
                    travel_date=travel_date,
                    selected_support=guaranteed_supports,
                )
            )
        if restaurant_target:
            guaranteed_supports.extend(
                _select_support_candidates(
                    selected,
                    [
                        place
                        for place in support_candidates
                        if is_restaurant_stop(place)
                        and place not in guaranteed_supports
                    ],
                    restaurant_target,
                    weather=weather,
                    travel_date=travel_date,
                    selected_support=guaranteed_supports,
                )
            )

        total_support_budget = max(total_support_budget, len(guaranteed_supports))
        additional_supports = _select_support_candidates(
            selected,
            [place for place in support_candidates if place not in guaranteed_supports],
            max(0, total_support_budget - len(guaranteed_supports)),
            weather=weather,
            travel_date=travel_date,
            selected_support=guaranteed_supports,
        )
        selected = _merge_support_stops(
            selected,
            guaranteed_supports + additional_supports,
            weather=weather,
            travel_date=travel_date,
        )
        selected = _trim_route_by_limits(
            selected,
            max_total_stops,
            max_total_minutes,
            max_leg_km,
            max_landmarks=max_landmarks,
        )

    if not selected:
        selected = _trim_route_by_limits(
            _best_compact_route(places, weather, travel_date),
            min(day_count * max(3, preset["main_stops_per_day"]), 10),
            max_total_minutes,
            max_leg_km,
            max_landmarks=max_landmarks,
        )

    selected_keys = {(place.name.casefold(), round(place.lat, 5), round(place.lon, 5)) for place in selected}
    alternatives = [
        place
        for place in places
        if (place.name.casefold(), round(place.lat, 5), round(place.lon, 5)) not in selected_keys
    ]

    return selected, alternatives


def route_distance_km(route: List[Place]) -> float:
    if len(route) < 2:
        return 0.0

    return sum(haversine_km(route[index], route[index + 1]) for index in range(len(route) - 1))


def estimate_visit_minutes(place: Place) -> int:
    kinds = (place.kinds or "").lower()

    if "museum" in kinds:
        return 90
    if "park" in kinds or "natural" in kinds:
        return 60
    if "heritage" in kinds or "historic" in kinds or "tourism.sights" in kinds:
        return 75
    if "cafe" in kinds or "restaurant" in kinds or "bar" in kinds:
        return 50
    return 45


def build_route_metrics(route: List[Place]) -> RouteMetrics:
    distance_km = round(route_distance_km(route), 2)
    estimated_walk_minutes = round((distance_km / 4.5) * 60) if distance_km else 0
    estimated_visit_minutes = sum(estimate_visit_minutes(place) for place in route)

    return RouteMetrics(
        distance_km=distance_km,
        estimated_walk_minutes=estimated_walk_minutes,
        estimated_visit_minutes=estimated_visit_minutes,
        estimated_total_minutes=estimated_walk_minutes + estimated_visit_minutes,
    )
