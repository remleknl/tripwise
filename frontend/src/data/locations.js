// Bilingual location data — TR/EN labels for countries, cities, districts.
// "value" is always the English API key sent to the backend.

export const COUNTRIES = [
  { value: "Australia",             tr: "Avustralya",                   en: "Australia" },
  { value: "Austria",               tr: "Avusturya",                    en: "Austria" },
  { value: "Canada",                tr: "Kanada",                       en: "Canada" },
  { value: "Czech Republic",        tr: "Çekya",                        en: "Czech Republic" },
  { value: "France",                tr: "Fransa",                       en: "France" },
  { value: "Germany",               tr: "Almanya",                      en: "Germany" },
  { value: "Greece",                tr: "Yunanistan",                   en: "Greece" },
  { value: "Italy",                 tr: "İtalya",                       en: "Italy" },
  { value: "Japan",                 tr: "Japonya",                      en: "Japan" },
  { value: "Netherlands",           tr: "Hollanda",                     en: "Netherlands" },
  { value: "Portugal",              tr: "Portekiz",                     en: "Portugal" },
  { value: "Spain",                 tr: "İspanya",                      en: "Spain" },
  { value: "Switzerland",           tr: "İsviçre",                      en: "Switzerland" },
  { value: "Thailand",              tr: "Tayland",                      en: "Thailand" },
  { value: "Turkey",                tr: "Türkiye",                      en: "Turkey" },
  { value: "United Arab Emirates",  tr: "Birleşik Arap Emirlikleri",   en: "United Arab Emirates" },
  { value: "United Kingdom",        tr: "Birleşik Krallık",             en: "United Kingdom" },
  { value: "United States",         tr: "Amerika Birleşik Devletleri", en: "United States" },
];

export const CITIES_BY_COUNTRY = {
  Australia: [
    { value: "Brisbane",  tr: "Brisbane",  en: "Brisbane" },
    { value: "Melbourne", tr: "Melbourne", en: "Melbourne" },
    { value: "Sydney",    tr: "Sidney",    en: "Sydney" },
  ],
  Austria: [
    { value: "Innsbruck", tr: "Innsbruck", en: "Innsbruck" },
    { value: "Salzburg",  tr: "Salzburg",  en: "Salzburg" },
    { value: "Vienna",    tr: "Viyana",    en: "Vienna" },
  ],
  Canada: [
    { value: "Montreal",  tr: "Montreal",  en: "Montreal" },
    { value: "Toronto",   tr: "Toronto",   en: "Toronto" },
    { value: "Vancouver", tr: "Vancouver", en: "Vancouver" },
  ],
  "Czech Republic": [
    { value: "Brno",           tr: "Brno",           en: "Brno" },
    { value: "Cesky Krumlov",  tr: "Cesky Krumlov",  en: "Český Krumlov" },
    { value: "Prague",         tr: "Prag",            en: "Prague" },
  ],
  France: [
    { value: "Lyon",      tr: "Lyon",      en: "Lyon" },
    { value: "Marseille", tr: "Marsilya",  en: "Marseille" },
    { value: "Nice",      tr: "Nisa",      en: "Nice" },
    { value: "Paris",     tr: "Paris",     en: "Paris" },
  ],
  Germany: [
    { value: "Berlin",  tr: "Berlin",  en: "Berlin" },
    { value: "Cologne", tr: "Köln",    en: "Cologne" },
    { value: "Hamburg", tr: "Hamburg", en: "Hamburg" },
    { value: "Munich",  tr: "Münih",   en: "Munich" },
  ],
  Greece: [
    { value: "Athens",       tr: "Atina",     en: "Athens" },
    { value: "Santorini",    tr: "Santorini", en: "Santorini" },
    { value: "Thessaloniki", tr: "Selanik",   en: "Thessaloniki" },
  ],
  Italy: [
    { value: "Florence", tr: "Floransa", en: "Florence" },
    { value: "Milan",    tr: "Milano",   en: "Milan" },
    { value: "Rome",     tr: "Roma",     en: "Rome" },
    { value: "Venice",   tr: "Venedik",  en: "Venice" },
  ],
  Japan: [
    { value: "Kyoto",   tr: "Kyoto",   en: "Kyoto" },
    { value: "Osaka",   tr: "Osaka",   en: "Osaka" },
    { value: "Sapporo", tr: "Sapporo", en: "Sapporo" },
    { value: "Tokyo",   tr: "Tokyo",   en: "Tokyo" },
  ],
  Netherlands: [
    { value: "Amsterdam", tr: "Amsterdam", en: "Amsterdam" },
    { value: "Rotterdam", tr: "Rotterdam", en: "Rotterdam" },
    { value: "The Hague", tr: "Lahey",     en: "The Hague" },
    { value: "Utrecht",   tr: "Utrecht",   en: "Utrecht" },
  ],
  Portugal: [
    { value: "Lisbon", tr: "Lizbon", en: "Lisbon" },
    { value: "Porto",  tr: "Porto",  en: "Porto" },
    { value: "Sintra", tr: "Sintra", en: "Sintra" },
  ],
  Spain: [
    { value: "Barcelona", tr: "Barcelona", en: "Barcelona" },
    { value: "Madrid",    tr: "Madrid",    en: "Madrid" },
    { value: "Seville",   tr: "Sevilla",   en: "Seville" },
    { value: "Valencia",  tr: "Valencia",  en: "Valencia" },
  ],
  Switzerland: [
    { value: "Geneva",  tr: "Cenevre", en: "Geneva" },
    { value: "Lucerne", tr: "Lucerne", en: "Lucerne" },
    { value: "Zurich",  tr: "Zürih",   en: "Zurich" },
  ],
  Thailand: [
    { value: "Bangkok",    tr: "Bangkok",    en: "Bangkok" },
    { value: "Chiang Mai", tr: "Chiang Mai", en: "Chiang Mai" },
    { value: "Phuket",     tr: "Phuket",     en: "Phuket" },
  ],
  Turkey: [
    { value: "Ankara",     tr: "Ankara",     en: "Ankara" },
    { value: "Antalya",    tr: "Antalya",    en: "Antalya" },
    { value: "Bursa",      tr: "Bursa",      en: "Bursa" },
    { value: "Cappadocia", tr: "Kapadokya",  en: "Cappadocia" },
    { value: "Istanbul",   tr: "İstanbul",   en: "Istanbul" },
    { value: "Izmir",      tr: "İzmir",      en: "Izmir" },
  ],
  "United Arab Emirates": [
    { value: "Abu Dhabi", tr: "Abu Dabi", en: "Abu Dhabi" },
    { value: "Dubai",     tr: "Dubai",    en: "Dubai" },
    { value: "Sharjah",   tr: "Sharjah",  en: "Sharjah" },
  ],
  "United Kingdom": [
    { value: "Edinburgh",  tr: "Edinburgh",  en: "Edinburgh" },
    { value: "Liverpool",  tr: "Liverpool",  en: "Liverpool" },
    { value: "London",     tr: "Londra",     en: "London" },
    { value: "Manchester", tr: "Manchester", en: "Manchester" },
  ],
  "United States": [
    { value: "Chicago",       tr: "Chicago",       en: "Chicago" },
    { value: "Los Angeles",   tr: "Los Angeles",   en: "Los Angeles" },
    { value: "New York",      tr: "New York",      en: "New York" },
    { value: "San Francisco", tr: "San Francisco", en: "San Francisco" },
  ],
};

// Districts: only the "whole city" entry differs between languages.
// Other district names are proper names and don't change.
const WHOLE_CITY = { tr: "Şehir geneli", en: "Whole city" };

export const DISTRICTS_BY_CITY = {
  Istanbul: [
    { value: "",             tr: WHOLE_CITY.tr,  en: WHOLE_CITY.en },
    { value: "Balat",        tr: "Balat",         en: "Balat" },
    { value: "Besiktas",     tr: "Beşiktaş",      en: "Beşiktaş" },
    { value: "Galata",       tr: "Galata",         en: "Galata" },
    { value: "Kadikoy",      tr: "Kadıköy",        en: "Kadıköy" },
    { value: "Karakoy",      tr: "Karaköy",        en: "Karaköy" },
    { value: "Moda",         tr: "Moda",           en: "Moda" },
    { value: "Nisantasi",    tr: "Nişantaşı",      en: "Nişantaşı" },
    { value: "Ortakoy",      tr: "Ortaköy",        en: "Ortaköy" },
    { value: "Sultanahmet",  tr: "Sultanahmet",    en: "Sultanahmet" },
    { value: "Uskudar",      tr: "Üsküdar",        en: "Üsküdar" },
  ],
  Ankara: [
    { value: "",         tr: WHOLE_CITY.tr,  en: WHOLE_CITY.en },
    { value: "Cankaya",  tr: "Çankaya",       en: "Çankaya" },
    { value: "Kizilay",  tr: "Kızılay",       en: "Kızılay" },
    { value: "Ulus",     tr: "Ulus",          en: "Ulus" },
  ],
  Izmir: [
    { value: "",           tr: WHOLE_CITY.tr,  en: WHOLE_CITY.en },
    { value: "Alsancak",   tr: "Alsancak",      en: "Alsancak" },
    { value: "Karsiyaka",  tr: "Karşıyaka",     en: "Karşıyaka" },
    { value: "Konak",      tr: "Konak",         en: "Konak" },
  ],
  London: [
    { value: "",             tr: WHOLE_CITY.tr,  en: WHOLE_CITY.en },
    { value: "Camden",       tr: "Camden",        en: "Camden" },
    { value: "Shoreditch",   tr: "Shoreditch",    en: "Shoreditch" },
    { value: "Westminster",  tr: "Westminster",   en: "Westminster" },
  ],
  Paris: [
    { value: "",                        tr: WHOLE_CITY.tr,               en: WHOLE_CITY.en },
    { value: "Le Marais",               tr: "Le Marais",                  en: "Le Marais" },
    { value: "Montmartre",              tr: "Montmartre",                 en: "Montmartre" },
    { value: "Saint-Germain-des-Pres",  tr: "Saint-Germain-des-Prés",    en: "Saint-Germain-des-Prés" },
  ],
};

// ── Helper functions (all accept lang param) ──────────────────────────────

function pick(item, lang) {
  return item?.[lang] ?? item?.en ?? "";
}

export function getCountryOptions(lang) {
  return COUNTRIES.map((c) => ({ value: c.value, label: pick(c, lang) }));
}

export function getCityOptions(countryValue, lang) {
  return (CITIES_BY_COUNTRY[countryValue] || []).map((c) => ({
    value: c.value,
    label: pick(c, lang),
  }));
}

export function getDistrictOptions(cityValue, lang) {
  return (DISTRICTS_BY_CITY[cityValue] || [{ value: "", tr: WHOLE_CITY.tr, en: WHOLE_CITY.en }]).map((d) => ({
    value: d.value,
    label: pick(d, lang),
  }));
}

export function getCountryLabel(countryValue, lang) {
  const item = COUNTRIES.find((c) => c.value === countryValue);
  return item ? pick(item, lang) : countryValue;
}

export function getCityLabel(countryValue, cityValue, lang) {
  const item = (CITIES_BY_COUNTRY[countryValue] || []).find((c) => c.value === cityValue);
  return item ? pick(item, lang) : cityValue;
}

export function getDistrictLabel(cityValue, districtValue, lang) {
  const items = DISTRICTS_BY_CITY[cityValue];
  if (!items) return districtValue ? districtValue : (lang === "en" ? "Whole city" : "Şehir geneli");
  const item = items.find((d) => d.value === districtValue);
  return item ? pick(item, lang) : districtValue;
}
