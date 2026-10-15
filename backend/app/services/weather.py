from datetime import date, datetime, timedelta
from typing import List

import requests

from ..schemas.plan import WeatherSummary


BASE = "https://api.open-meteo.com/v1/forecast"


WEATHER_CODE_LABELS_TR = {
    0: "Açık",
    1: "Çoğunlukla açık",
    2: "Parçalı bulutlu",
    3: "Bulutlu",
    45: "Sisli",
    48: "Kırağılı sis",
    51: "Hafif çiseleme",
    53: "Çiseleme",
    55: "Yoğun çiseleme",
    61: "Hafif yağmur",
    63: "Yağmur",
    65: "Kuvvetli yağmur",
    71: "Hafif kar",
    73: "Kar",
    75: "Yoğun kar",
    80: "Sağanak",
    81: "Kuvvetli sağanak",
    82: "Çok kuvvetli sağanak",
    95: "Fırtınalı",
}

WEATHER_CODE_LABELS_EN = {
    0: "Clear",
    1: "Mostly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Icy fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Heavy drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    71: "Light snow",
    73: "Snow",
    75: "Heavy snow",
    80: "Showers",
    81: "Heavy showers",
    82: "Violent showers",
    95: "Thunderstorm",
}


class WeatherUpstreamError(RuntimeError):
    pass


def fetch_weather(
    lat: float,
    lon: float,
    days: int,
    start_date: str = None,
    language: str = "tr",
) -> List[WeatherSummary]:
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
            raise WeatherUpstreamError("Seçilen tarih bugünden önce olamaz")
        if parsed_date > latest_supported:
            raise WeatherUpstreamError("Seçilen tarih hava durumu tahmin aralığının dışında")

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

    labels = WEATHER_CODE_LABELS_EN if language == "en" else WEATHER_CODE_LABELS_TR
    fallback = "Variable" if language == "en" else "Değişken"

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
                label=labels.get(code, fallback),
                temp_max_c=round(temp_max, 1),
                temp_min_c=round(temp_min, 1),
            )
        )

    return forecast
