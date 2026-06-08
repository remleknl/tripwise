const CATEGORY_LABELS = {
  accommodation: "Konaklama",
  activity: "Etkinlik",
  airport: "Havalimanı",
  amenity: "Mekan",
  art: "Sanat",
  building: "Yapı",
  "building.historic": "Tarihi yapı",
  "building.tourism": "Turistik yapı",
  cafe: "Kafe",
  camping: "Kamp",
  catering: "Yeme içme",
  "catering.cafe": "Kafe",
  "catering.fast_food": "Hızlı yemek",
  "catering.ice_cream": "Dondurma",
  "catering.pub": "Pub",
  "catering.restaurant": "Restoran",
  "catering.bar": "Bar",
  church: "Kilise",
  commercial: "Ticari alan",
  entertainment: "Eğlence",
  "entertainment.amusement_arcade": "Oyun alanı",
  "entertainment.culture": "Kültür",
  "entertainment.culture.gallery": "Sanat galerisi",
  "entertainment.museum": "Müze",
  fee: "Ücretli",
  heritage: "Tarihi yer",
  historic: "Tarihi yer",
  iconic: "İkonik",
  internet_access: "İnternet erişimi",
  landmark: "Öne çıkan yer",
  leisure: "Boş zaman",
  "leisure.park": "Park",
  "leisure.spa": "Spa",
  no: "Yok",
  no_fee: "Ücretsiz",
  "man_made.tower": "Kule",
  memorial: "Anıt",
  monument: "Anıt",
  natural: "Doğa",
  park: "Park",
  pedestrian: "Yürüyüş alanı",
  place_of_worship: "İbadet yeri",
  religion: "Dini mekan",
  "religion.place_of_worship": "İbadet yeri",
  tourism: "Turistik nokta",
  wheelchair: "Tekerlekli sandalye erişimi",
};

const GENERIC_CATEGORY_KEYS = new Set([
  "activity",
  "amenity",
  "art",
  "building",
  "catering",
  "commercial",
  "entertainment",
  "leisure",
  "religion",
  "tourism",
]);

function titleCase(raw) {
  return raw
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toCategoryLabel(key) {
  return CATEGORY_LABELS[key] || titleCase(key.split(".").pop() || key);
}

export function getPlaceCategoryLabels(kinds, limit = 3) {
  if (!kinds) {
    return [];
  }

  const rawKeys = kinds
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const specificKeys = rawKeys.filter((key) => !GENERIC_CATEGORY_KEYS.has(key));
  const keysToUse = (specificKeys.length ? specificKeys : rawKeys).slice(0, limit);
  const seen = new Set();

  return keysToUse
    .map((key) => toCategoryLabel(key))
    .filter((label) => {
      if (seen.has(label)) {
        return false;
      }
      seen.add(label);
      return true;
    });
}
