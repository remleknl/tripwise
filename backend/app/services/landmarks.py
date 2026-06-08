from typing import List, Optional
from urllib.parse import quote_plus

import requests

from ..core.config import settings
from ..schemas.plan import Place
from .geoapify import GeoapifyConfigError, GeoapifyUpstreamError
from .routing import haversine_km


GEOCODE_BASE = "https://api.geoapify.com/v1/geocode/search"


LANDMARKS_BY_CITY = {
    ("Australia", "Brisbane"): ["South Bank Parklands", "Story Bridge", "Gallery of Modern Art Brisbane"],
    ("Australia", "Melbourne"): ["Federation Square", "Royal Botanic Gardens Melbourne", "National Gallery of Victoria"],
    ("Australia", "Sydney"): ["Sydney Opera House", "Sydney Harbour Bridge", "Royal Botanic Garden Sydney"],
    ("Austria", "Innsbruck"): ["Golden Roof Innsbruck", "Ambras Castle", "Nordkette"],
    ("Austria", "Salzburg"): ["Hohensalzburg Fortress", "Mirabell Palace", "Mozart Birthplace"],
    ("Austria", "Vienna"): ["Schonbrunn Palace", "St. Stephen's Cathedral Vienna", "Belvedere Palace"],
    ("Canada", "Montreal"): ["Notre-Dame Basilica Montreal", "Mount Royal Park", "Old Port of Montreal"],
    ("Canada", "Toronto"): ["CN Tower", "Royal Ontario Museum", "Casa Loma"],
    ("Canada", "Vancouver"): ["Stanley Park", "Granville Island", "Vancouver Art Gallery"],
    ("Czech Republic", "Brno"): ["Spilberk Castle", "Cathedral of St. Peter and Paul Brno", "Villa Tugendhat"],
    ("Czech Republic", "Cesky Krumlov"): ["Cesky Krumlov Castle", "Historic Centre of Cesky Krumlov", "Egon Schiele Art Centrum"],
    ("Czech Republic", "Prague"): ["Charles Bridge", "Prague Castle", "Old Town Square Prague"],
    ("France", "Lyon"): ["Basilica of Notre-Dame de Fourviere", "Vieux Lyon", "Musee des Beaux-Arts de Lyon"],
    ("France", "Marseille"): ["Basilique Notre-Dame de la Garde", "Old Port of Marseille", "Mucem Marseille"],
    ("France", "Nice"): ["Promenade des Anglais", "Castle Hill Nice", "Musee Matisse Nice"],
    ("France", "Paris"): ["Eiffel Tower", "Louvre Museum", "Notre-Dame de Paris", "Arc de Triomphe", "Musee d'Orsay"],
    ("Germany", "Berlin"): ["Brandenburg Gate", "Museum Island Berlin", "Reichstag Building"],
    ("Germany", "Cologne"): ["Cologne Cathedral", "Museum Ludwig", "Hohenzollern Bridge"],
    ("Germany", "Hamburg"): ["Elbphilharmonie", "Miniatur Wunderland", "Speicherstadt"],
    ("Germany", "Munich"): ["Marienplatz Munich", "Nymphenburg Palace", "English Garden Munich"],
    ("Greece", "Athens"): ["Acropolis of Athens", "Parthenon", "Acropolis Museum"],
    ("Greece", "Santorini"): ["Oia Santorini", "Fira Santorini", "Akrotiri Archaeological Site"],
    ("Greece", "Thessaloniki"): ["White Tower of Thessaloniki", "Aristotelous Square", "Rotunda Thessaloniki"],
    ("Italy", "Florence"): ["Cathedral of Santa Maria del Fiore", "Uffizi Gallery", "Ponte Vecchio"],
    ("Italy", "Milan"): ["Duomo di Milano", "Galleria Vittorio Emanuele II", "Sforza Castle"],
    ("Italy", "Rome"): ["Colosseum", "Pantheon Rome", "Trevi Fountain", "Roman Forum"],
    ("Italy", "Venice"): ["St. Mark's Basilica", "Rialto Bridge", "Doge's Palace Venice"],
    ("Japan", "Kyoto"): ["Fushimi Inari Taisha", "Kinkaku-ji", "Kiyomizu-dera"],
    ("Japan", "Osaka"): ["Osaka Castle", "Dotonbori", "Shitennoji"],
    ("Japan", "Sapporo"): ["Odori Park", "Sapporo Clock Tower", "Sapporo Beer Museum"],
    ("Japan", "Tokyo"): ["Tokyo Tower", "Senso-ji", "Shibuya Crossing", "Meiji Shrine"],
    ("Netherlands", "Amsterdam"): ["Rijksmuseum", "Van Gogh Museum", "Anne Frank House"],
    ("Netherlands", "Rotterdam"): ["Erasmus Bridge", "Markthal Rotterdam", "Cube Houses Rotterdam"],
    ("Netherlands", "The Hague"): ["Mauritshuis", "Binnenhof", "Peace Palace"],
    ("Netherlands", "Utrecht"): ["Dom Tower Utrecht", "Museum Speelklok", "Rietveld Schroder House"],
    ("Portugal", "Lisbon"): ["Belem Tower", "Jerónimos Monastery", "Praca do Comercio"],
    ("Portugal", "Porto"): ["Dom Luis I Bridge", "Livraria Lello", "Clerigos Tower"],
    ("Portugal", "Sintra"): ["Pena Palace", "Quinta da Regaleira", "Castle of the Moors"],
    ("Spain", "Barcelona"): ["Sagrada Familia", "Park Guell", "Casa Batllo"],
    ("Spain", "Madrid"): ["Prado Museum", "Royal Palace of Madrid", "Puerta del Sol"],
    ("Spain", "Seville"): ["Seville Cathedral", "Alcazar of Seville", "Plaza de Espana Seville"],
    ("Spain", "Valencia"): ["City of Arts and Sciences Valencia", "Valencia Cathedral", "Central Market Valencia"],
    ("Switzerland", "Geneva"): ["Jet d'Eau", "St Pierre Cathedral Geneva", "Palace of Nations"],
    ("Switzerland", "Lucerne"): ["Chapel Bridge", "Lion Monument Lucerne", "Lake Lucerne"],
    ("Switzerland", "Zurich"): ["Grossmunster", "Kunsthaus Zurich", "Lake Zurich"],
    ("Thailand", "Bangkok"): ["Grand Palace Bangkok", "Wat Arun", "Wat Pho"],
    ("Thailand", "Chiang Mai"): ["Wat Phra That Doi Suthep", "Wat Chedi Luang", "Chiang Mai Old City"],
    ("Thailand", "Phuket"): ["Big Buddha Phuket", "Wat Chalong", "Phuket Old Town"],
    ("Turkey", "Ankara"): ["Anitkabir", "Museum of Anatolian Civilizations", "Ankara Castle"],
    ("Turkey", "Antalya"): ["Hadrian's Gate Antalya", "Kaleici Antalya", "Antalya Museum"],
    ("Turkey", "Bursa"): ["Grand Mosque of Bursa", "Koza Han", "Green Tomb Bursa"],
    ("Turkey", "Cappadocia"): ["Goreme Open Air Museum", "Uchisar Castle", "Love Valley Cappadocia"],
    ("Turkey", "Istanbul"): ["Hagia Sophia", "Topkapi Palace", "Blue Mosque Istanbul", "Galata Tower", "Basilica Cistern"],
    ("Turkey", "Izmir"): ["Konak Square", "Izmir Clock Tower", "Agora of Smyrna"],
    ("United Arab Emirates", "Abu Dhabi"): ["Sheikh Zayed Grand Mosque", "Louvre Abu Dhabi", "Qasr Al Watan"],
    ("United Arab Emirates", "Dubai"): ["Burj Khalifa", "Dubai Mall", "Museum of the Future Dubai"],
    ("United Arab Emirates", "Sharjah"): ["Sharjah Museum of Islamic Civilization", "Al Noor Mosque", "Sharjah Art Museum"],
    ("United Kingdom", "Edinburgh"): ["Edinburgh Castle", "Royal Mile", "Arthur's Seat"],
    ("United Kingdom", "Liverpool"): ["Royal Albert Dock Liverpool", "The Beatles Story", "Liverpool Cathedral"],
    ("United Kingdom", "London"): ["Big Ben", "Tower of London", "British Museum", "Buckingham Palace"],
    ("United Kingdom", "Manchester"): ["Manchester Cathedral", "Science and Industry Museum Manchester", "John Rylands Library"],
    ("United States", "Chicago"): ["Millennium Park", "Art Institute of Chicago", "Willis Tower"],
    ("United States", "Los Angeles"): ["Griffith Observatory", "Hollywood Walk of Fame", "Getty Center"],
    ("United States", "New York"): ["Statue of Liberty", "Central Park", "Empire State Building", "Metropolitan Museum of Art"],
    ("United States", "San Francisco"): ["Golden Gate Bridge", "Alcatraz Island", "Fisherman's Wharf"],
}


def fetch_landmark_places(
    city: str,
    country: Optional[str],
    center_lat: float,
    center_lon: float,
    radius_m: int,
    district: Optional[str] = None,
    language: str = "en",
) -> List[Place]:
    if district:
        max_distance_km = radius_m / 1000
    else:
        max_distance_km = max(radius_m / 1000, 6)

    landmark_names = LANDMARKS_BY_CITY.get((country or "", city), [])
    if not landmark_names:
        return []
    if not settings.GEOAPIFY_API_KEY:
        raise GeoapifyConfigError("GEOAPIFY_API_KEY is not configured")

    center = Place(name="center", lat=center_lat, lon=center_lon)
    landmarks: List[Place] = []
    seen = set()

    for landmark_name in landmark_names:
        query = ", ".join(part for part in (landmark_name, city, country) if part)
        params = (
            f"text={quote_plus(query)}"
            "&format=json"
            "&limit=1"
            f"&lang={quote_plus(language)}"
            f"&apiKey={quote_plus(settings.GEOAPIFY_API_KEY)}"
        )
        try:
            response = requests.get(f"{GEOCODE_BASE}?{params}", timeout=20)
            response.raise_for_status()
            payload = response.json()
        except requests.HTTPError as exc:
            status_code = exc.response.status_code if exc.response is not None else "unknown"
            raise GeoapifyUpstreamError(f"Geoapify landmark search failed with status {status_code}") from exc
        except requests.RequestException as exc:
            raise GeoapifyUpstreamError("Geoapify landmark search could not be reached") from exc

        results = payload.get("results") or []
        if not results:
            continue

        first = results[0]
        lat = first.get("lat")
        lon = first.get("lon")
        if lat is None or lon is None:
            continue

        place = Place(
            name=landmark_name,
            lat=lat,
            lon=lon,
            kinds="landmark,iconic",
            score=100,
            is_landmark=True,
        )
        if haversine_km(center, place) > max_distance_km:
            continue

        key = (place.name.casefold(), round(place.lat, 5), round(place.lon, 5))
        if key in seen:
            continue
        seen.add(key)
        landmarks.append(place)

    return landmarks
