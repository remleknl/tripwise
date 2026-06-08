from typing import List, Optional

import requests

from ..core.config import settings
from ..schemas.plan import Place


BASE = "https://api.geoapify.com/v2/places"


class GeoapifyConfigError(RuntimeError):
    pass


class GeoapifyUpstreamError(RuntimeError):
    pass


INTEREST_CATEGORY_MAP = {
    "museum": ["entertainment.museum"],
    "museums": ["entertainment.museum"],
    "muze": ["entertainment.museum"],
    "muzeler": ["entertainment.museum"],
    "historic": ["heritage"],
    "history": ["heritage"],
    "tarihi": ["heritage"],
    "tarih": ["heritage"],
    "art": ["entertainment.culture.gallery", "commercial.art"],
    "sanat": ["entertainment.culture.gallery", "commercial.art"],
    "gallery": ["entertainment.culture.gallery"],
    "galeri": ["entertainment.culture.gallery"],
    "theatre": ["entertainment.culture.theatre"],
    "theater": ["entertainment.culture.theatre"],
    "tiyatro": ["entertainment.culture.theatre"],
    "park": ["leisure.park"],
    "parks": ["leisure.park"],
    "doga": ["natural", "leisure.park"],
    "doğa": ["natural", "leisure.park"],
    "nature": ["natural", "leisure.park"],
    "cafe": ["catering.cafe"],
    "cafes": ["catering.cafe"],
    "kafe": ["catering.cafe"],
    "kahve": ["catering.cafe.coffee"],
    "coffee": ["catering.cafe.coffee"],
    "restaurant": ["catering.restaurant"],
    "restaurants": ["catering.restaurant"],
    "restoran": ["catering.restaurant"],
    "yemek": ["catering"],
    "food": ["catering"],
    "shopping": ["commercial"],
    "alisveris": ["commercial"],
    "alışveriş": ["commercial"],
    "mall": ["commercial.shopping_mall"],
    "nightlife": ["adult.nightclub", "catering.bar"],
    "bar": ["catering.bar"],
    "bars": ["catering.bar"],
    "zoo": ["entertainment.zoo"],
    "aquarium": ["entertainment.aquarium"],
}


def _categories_from_interests(interests: Optional[List[str]]) -> str:
    if not interests:
        return "entertainment.museum,heritage,leisure.park"

    categories: List[str] = []
    seen = set()

    for interest in interests:
        normalized = interest.strip().lower()
        mapped = INTEREST_CATEGORY_MAP.get(normalized)
        if mapped:
            for category in mapped:
                if category not in seen:
                    seen.add(category)
                    categories.append(category)
            continue

        # Allow advanced users to enter a raw Geoapify category directly.
        if "." in normalized and normalized not in seen:
            seen.add(normalized)
            categories.append(normalized)

    if not categories:
        return "entertainment.museum,heritage,leisure.park"

    return ",".join(categories)


def _normalize_number(value, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _score_place(props: dict, categories: List[str]) -> float:
    rank = props.get("rank") or {}
    popularity = _normalize_number(rank.get("popularity"))
    confidence = _normalize_number(rank.get("confidence"))
    importance = _normalize_number(rank.get("importance"))

    score = 50.0
    score += min(popularity, 1.0) * 25
    score += min(confidence, 1.0) * 15
    score += min(importance, 1.0) * 10
    score += min(len(categories), 6) * 2

    if props.get("name"):
        score += 5
    if props.get("website") or props.get("opening_hours"):
        score += 4
    if props.get("address_line2") or props.get("formatted"):
        score += 2
    if any(category in categories for category in ("heritage", "tourism.sights", "entertainment.museum")):
        score += 4
    if any(category.startswith("catering.") for category in categories):
        score += 2

    return round(max(0, min(score, 100)), 1)


def _normalize_opening_hours(props: dict) -> Optional[str]:
    opening_hours = props.get("opening_hours")
    if isinstance(opening_hours, str) and opening_hours.strip():
        return opening_hours.strip()

    if isinstance(opening_hours, dict):
        for key in ("text", "display", "value"):
            value = opening_hours.get(key)
            if isinstance(value, str) and value.strip():
                return value.strip()

    raw = ((props.get("datasource") or {}).get("raw") or {})
    raw_opening_hours = raw.get("opening_hours")
    if isinstance(raw_opening_hours, str) and raw_opening_hours.strip():
        return raw_opening_hours.strip()

    return None


def _clean_places(features: List[dict]) -> List[Place]:
    places: List[Place] = []
    seen = set()

    for item in features:
        props = item.get("properties", {})
        lat = props.get("lat")
        lon = props.get("lon")
        if lat is None or lon is None:
            continue

        name = (props.get("name") or "").strip()
        if not name:
            continue

        dedupe_key = (name.casefold(), round(lat, 5), round(lon, 5))
        if dedupe_key in seen:
            continue
        seen.add(dedupe_key)

        categories = props.get("categories") or []
        places.append(
            Place(
                name=name,
                lat=lat,
                lon=lon,
                kinds=",".join(categories) if categories else None,
                opening_hours=_normalize_opening_hours(props),
                score=_score_place(props, categories),
            )
        )

    return places


def fetch_places(
    lat: float,
    lon: float,
    radius_m: int,
    interests: Optional[List[str]] = None,
    limit: int = 20,
    language: str = "en",
) -> List[Place]:
    if not settings.GEOAPIFY_API_KEY:
        raise GeoapifyConfigError("GEOAPIFY_API_KEY is not configured")

    params = {
        "categories": _categories_from_interests(interests),
        "filter": f"circle:{lon},{lat},{radius_m}",
        "bias": f"proximity:{lon},{lat}",
        "limit": limit,
        "lang": language,
        "apiKey": settings.GEOAPIFY_API_KEY,
    }

    try:
        r = requests.get(BASE, params=params, timeout=20)
        r.raise_for_status()
        data = r.json()
    except requests.HTTPError as exc:
        status_code = exc.response.status_code if exc.response is not None else "unknown"
        raise GeoapifyUpstreamError(f"Geoapify request failed with status {status_code}") from exc
    except requests.RequestException as exc:
        raise GeoapifyUpstreamError("Geoapify could not be reached") from exc

    return _clean_places(data.get("features", []))
