from typing import Optional
from urllib.parse import quote_plus

import requests

from ..core.config import settings
from .geoapify import GeoapifyConfigError, GeoapifyUpstreamError


GEOCODE_BASE = "https://api.geoapify.com/v1/geocode/search"


def resolve_city_coordinates(city: str, country: Optional[str] = None, district: Optional[str] = None) -> tuple[float, float]:
    normalized_city = city.strip()
    if not normalized_city:
        raise ValueError("city is required")
    normalized_country = country.strip() if country else ""
    normalized_district = district.strip() if district else ""

    if not settings.GEOAPIFY_API_KEY:
        raise GeoapifyConfigError("GEOAPIFY_API_KEY is not configured")

    query_parts = [part for part in (normalized_district, normalized_city, normalized_country) if part]
    query_text = ", ".join(query_parts)
    params = (
        f"text={quote_plus(query_text)}"
        "&type=city"
        "&format=json"
        "&limit=1"
        f"&apiKey={quote_plus(settings.GEOAPIFY_API_KEY)}"
    )

    try:
        response = requests.get(f"{GEOCODE_BASE}?{params}", timeout=20)
        response.raise_for_status()
        payload = response.json()
    except requests.HTTPError as exc:
        status_code = exc.response.status_code if exc.response is not None else "unknown"
        raise GeoapifyUpstreamError(f"Geoapify geocoding failed with status {status_code}") from exc
    except requests.RequestException as exc:
        raise GeoapifyUpstreamError("Geoapify geocoding could not be reached") from exc

    results = payload.get("results") or []
    if not results:
        target = query_text
        raise ValueError(f"Could not find a city named '{target}'")

    first = results[0]
    lat = first.get("lat")
    lon = first.get("lon")
    if lat is None or lon is None:
        raise ValueError(f"Could not resolve coordinates for '{query_text}'")

    return lat, lon
