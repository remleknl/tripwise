from datetime import date, datetime, timedelta
from typing import List

import requests

from ..schemas.plan import WeatherSummary


BASE = "https://api.open-meteo.com/v1/forecast"


WEATHER_CODE_LABELS = {
    0: "Acik",
    1: "Cogunlukla acik",
    2: "Parcali bulutlu",
    3: "Bulutlu",
    45: "Sisli",
    48: "Kirali sis",
    51: "Hafif ciseleme",
    53: "Ciseleme",
    55: "Yogun ciseleme",
    61: "Hafif yagmur",
    63: "Yagmur",
    65: "Kuvvetli yagmur",
    71: "Hafif kar",
    73: "Kar",
    75: "Yogun kar",
    80: "Sağanak",
    81: "Kuvvetli sağanak",
    82: "Cok kuvvetli sağanak",
    95: "Firtinali",
}


class WeatherUpstreamError(RuntimeError):
    pass


def fetch_weather(lat: float, lon: float, days: int, start_date: str = None) -> List[WeatherSummary]:
    params = {
        "latitude": lat,
        "longitude": lon,
        "daily": "weather_code,temperature_2m_max,temperature_2m_min",
        "timezone": "auto",
    }
    forecast_days = max(1, min(days, 7))

    if start_date:
        parsed_date = datetime.strptime(start_date, "%Y-%m-%d").date()
        today = date.today()
        latest_supported = today + timedelta(days=15)
        if parsed_date < today:
            raise WeatherUpstreamError("Secilen tarih bugunden once olamaz")
        if parsed_date > latest_supported:
            raise WeatherUpstreamError("Secilen tarih hava durumu tahmin araliginin disinda")

        end_date = parsed_date + timedelta(days=forecast_days - 1)
        params["start_date"] = parsed_date.isoformat()
        params["end_date"] = end_date.isoformat()
    else:
        params["forecast_days"] = forecast_days

    try:
        response = requests.get(BASE, params=params, timeout=20)
        response.raise_for_status()
        data = response.json()
    except requests.HTTPError as exc:
        status_code = exc.response.status_code if exc.response is not None else "unknown"
        raise WeatherUpstreamError(f"Weather request failed with status {status_code}") from exc
    except requests.RequestException as exc:
        raise WeatherUpstreamError("Weather service could not be reached") from exc

    daily = data.get("daily", {})
    dates = daily.get("time", [])
    codes = daily.get("weather_code", [])
    max_temps = daily.get("temperature_2m_max", [])
    min_temps = daily.get("temperature_2m_min", [])

    forecast = []
    for forecast_date, code, temp_max, temp_min in zip(dates, codes, max_temps, min_temps):
        forecast.append(
            WeatherSummary(
                date=forecast_date,
                label=WEATHER_CODE_LABELS.get(code, "Degisken"),
                temp_max_c=round(temp_max, 1),
                temp_min_c=round(temp_min, 1),
            )
        )

    return forecast
