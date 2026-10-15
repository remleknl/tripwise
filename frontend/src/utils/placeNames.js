const PLACE_NAME_TR = {
  "Arc de Triomphe": "Zafer Takı",
  "Basilica Cistern": "Yerebatan Sarnıcı",
  "Blue Mosque Istanbul": "Sultanahmet Camii",
  "British Museum": "British Museum",
  "Eiffel Tower": "Eyfel Kulesi",
  "Galata Tower": "Galata Kulesi",
  "Hagia Sophia": "Ayasofya",
  "Louvre Museum": "Louvre Müzesi",
  "Musee d'Orsay": "Orsay Müzesi",
  "Musée d'Orsay": "Orsay Müzesi",
  "Notre-Dame de Paris": "Notre-Dame Katedrali",
  "Pantheon Rome": "Pantheon",
  "St. Mark's Basilica": "San Marco Bazilikası",
  "St. Stephen's Cathedral Vienna": "Aziz Stefan Katedrali",
  "Topkapi Palace": "Topkapı Sarayı",
  Colosseum: "Kolezyum",
  Rijksmuseum: "Rijksmuseum",
  Sensoji: "Senso-ji",
};

export function getDisplayPlaceName(placeOrName, lang = "tr") {
  const rawName =
    typeof placeOrName === "string" ? placeOrName : placeOrName?.name;

  if (!rawName) {
    return "";
  }

  if (lang !== "tr") {
    return rawName;
  }

  return PLACE_NAME_TR[rawName] || rawName;
}
