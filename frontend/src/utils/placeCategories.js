const CATEGORY_LABELS_TR = {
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

const CATEGORY_LABELS_EN = {
  accommodation: "Accommodation",
  activity: "Activity",
  airport: "Airport",
  amenity: "Amenity",
  art: "Art",
  building: "Building",
  "building.historic": "Historic building",
  "building.tourism": "Tourist building",
  cafe: "Café",
  camping: "Camping",
  catering: "Food & drink",
  "catering.cafe": "Café",
  "catering.fast_food": "Fast food",
  "catering.ice_cream": "Ice cream",
  "catering.pub": "Pub",
  "catering.restaurant": "Restaurant",
  "catering.bar": "Bar",
  church: "Church",
  commercial: "Commercial",
  entertainment: "Entertainment",
  "entertainment.amusement_arcade": "Arcade",
  "entertainment.culture": "Culture",
  "entertainment.culture.gallery": "Art gallery",
  "entertainment.museum": "Museum",
  fee: "Fee required",
  heritage: "Heritage site",
  historic: "Historic site",
  iconic: "Iconic",
  internet_access: "Internet access",
  landmark: "Landmark",
  leisure: "Leisure",
  "leisure.park": "Park",
  "leisure.spa": "Spa",
  no: "None",
  no_fee: "Free entry",
  "man_made.tower": "Tower",
  memorial: "Memorial",
  monument: "Monument",
  natural: "Nature",
  park: "Park",
  pedestrian: "Walking area",
  place_of_worship: "Place of worship",
  religion: "Religious site",
  "religion.place_of_worship": "Place of worship",
  tourism: "Tourist attraction",
  wheelchair: "Wheelchair accessible",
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

const CATEGORY_ACCENTS = [
  {
    match: ["museum", "art", "gallery", "culture"],
    tone: "rose",
    label: { tr: "Kültür", en: "Culture" },
    colors: {
      soft: "#FDECEC",
      border: "#F3C8C8",
      text: "#A23A3A",
      marker: "#E76F51",
      markerFill: "#FAD1C7",
    },
  },
  {
    match: ["historic", "heritage", "monument", "memorial", "castle", "tower", "landmark"],
    tone: "amber",
    label: { tr: "Tarih", en: "History" },
    colors: {
      soft: "#FFF4E5",
      border: "#F4D4A2",
      text: "#9A6700",
      marker: "#E9A227",
      markerFill: "#FBE2AA",
    },
  },
  {
    match: ["park", "natural", "nature", "garden", "beach", "camping"],
    tone: "green",
    label: { tr: "Doğa", en: "Nature" },
    colors: {
      soft: "#EBF7F1",
      border: "#B8DEC8",
      text: "#2D6A4F",
      marker: "#40916C",
      markerFill: "#BFE3D2",
    },
  },
  {
    match: ["cafe", "restaurant", "bar", "pub", "ice_cream", "fast_food", "catering"],
    tone: "plum",
    label: { tr: "Yeme İçme", en: "Food & Drink" },
    colors: {
      soft: "#F4EEFA",
      border: "#D8C7EA",
      text: "#6B4E9B",
      marker: "#8E6CCF",
      markerFill: "#D9CBF2",
    },
  },
  {
    match: ["shopping", "commercial", "mall"],
    tone: "blue",
    label: { tr: "Alışveriş", en: "Shopping" },
    colors: {
      soft: "#EAF3FF",
      border: "#BFD7F8",
      text: "#245C9F",
      marker: "#4D96FF",
      markerFill: "#CFE2FF",
    },
  },
  {
    match: ["airport", "station", "transport", "bus"],
    tone: "slate",
    label: { tr: "Ulaşım", en: "Transport" },
    colors: {
      soft: "#EEF1F4",
      border: "#CDD5DF",
      text: "#49566A",
      marker: "#64748B",
      markerFill: "#D8E0EA",
    },
  },
];

function titleCase(raw) {
  return raw
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toCategoryLabel(key, lang = "tr") {
  const labels = lang === "en" ? CATEGORY_LABELS_EN : CATEGORY_LABELS_TR;
  return labels[key] || titleCase(key.split(".").pop() || key);
}

export function getPlaceCategoryLabels(kinds, limit = 3, lang = "tr") {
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
    .map((key) => toCategoryLabel(key, lang))
    .filter((label) => {
      if (seen.has(label)) {
        return false;
      }
      seen.add(label);
      return true;
    });
}

export function getCategoryAccent(kinds, lang = "tr") {
  const rawKeys = (kinds || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  const accent =
    CATEGORY_ACCENTS.find((item) =>
      rawKeys.some((key) => item.match.some((token) => key.includes(token)))
    ) || CATEGORY_ACCENTS[2];

  return {
    ...accent,
    label: accent.label[lang] || accent.label.tr,
  };
}
