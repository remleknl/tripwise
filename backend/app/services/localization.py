LANGUAGE_BY_COUNTRY = {
    "Australia": "en",
    "Austria": "de",
    "Canada": "en",
    "Czech Republic": "cs",
    "France": "fr",
    "Germany": "de",
    "Greece": "el",
    "Italy": "it",
    "Japan": "ja",
    "Netherlands": "nl",
    "Portugal": "pt",
    "Spain": "es",
    "Switzerland": "de",
    "Thailand": "th",
    "Turkey": "tr",
    "United Arab Emirates": "ar",
    "United Kingdom": "en",
    "United States": "en",
}


def language_for_country(country: str = "") -> str:
    return LANGUAGE_BY_COUNTRY.get(country or "", "en")
