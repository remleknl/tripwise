import { getPlaceCategoryLabels } from "./placeCategories";

const PLACE_STORIES = [
  {
    match: "ayasofya",
    tr: "Ayasofya, Bizans döneminde katedral olarak inşa edildi ve yüzyıllar boyunca İstanbul'un en önemli simgelerinden biri oldu. Mimari ölçeği ve tarihsel dönüşümü nedeniyle şehrin en dikkat çekici duraklarından biridir.",
    en: "Hagia Sophia was built as a cathedral during the Byzantine era and has been one of Istanbul's most significant landmarks for centuries. Its architectural scale and historical transformation make it one of the city's most compelling stops.",
  },
  {
    match: "yerebatan",
    tr: "Yerebatan Sarnıcı, Bizans döneminden kalan etkileyici bir yer altı su yapısıdır. Sütunlu atmosferi ve tarihi dokusu nedeniyle İstanbul gezilerinde en çok merak edilen duraklardan biridir.",
    en: "Basilica Cistern is an impressive underground water structure from the Byzantine period. Its columned atmosphere and historic texture make it one of the most fascinating stops on any Istanbul visit.",
  },
  {
    match: "binbirdirek",
    tr: "Binbirdirek Sarnıcı, İstanbul'un geç antik dönem su yapılarından biridir. Yer altındaki kemerli yapısı ve taş dokusu, kısa ama güçlü bir tarihi deneyim sunar.",
    en: "The Thousand and One Columns Cistern is one of Istanbul's late antique water structures. Its underground arched interior and stone texture offer a brief but powerful historical experience.",
  },
  {
    match: "topkapı sarayı",
    tr: "Topkapı Sarayı, Osmanlı İmparatorluğu'nun uzun yıllar yönetim merkezi olarak kullanıldı. Saray avluları, koleksiyonları ve Boğaz manzarasıyla şehrin en önemli tarih duraklarından biridir.",
    en: "Topkapi Palace served as the administrative center of the Ottoman Empire for centuries. Its courtyards, collections, and Bosphorus views make it one of the city's most important historical stops.",
  },
  {
    match: "topkapi sarayi",
    tr: "Topkapı Sarayı, Osmanlı İmparatorluğu'nun uzun yıllar yönetim merkezi olarak kullanıldı. Saray avluları, koleksiyonları ve Boğaz manzarasıyla şehrin en önemli tarih duraklarından biridir.",
    en: "Topkapi Palace served as the administrative center of the Ottoman Empire for centuries. Its courtyards, collections, and Bosphorus views make it one of the city's most important historical stops.",
  },
  {
    match: "galata kulesi",
    tr: "Galata Kulesi, İstanbul siluetinin en tanınan yapılarından biridir. Tarihi kule kimliği ve çevresindeki yoğun kent dokusu nedeniyle hem kültürel hem görsel açıdan öne çıkar.",
    en: "Galata Tower is one of the most recognizable structures on the Istanbul skyline. Its historic identity and the dense urban fabric surrounding it make it stand out both culturally and visually.",
  },
  {
    match: "arkeoloji",
    tr: "İstanbul Arkeoloji Müzeleri, farklı dönemlere ait çok sayıda eseri bir araya getiren güçlü bir müze kompleksidir. Daha detaylı ve içerik odaklı bir ziyaret için öne çıkan duraklardan biridir.",
    en: "Istanbul Archaeological Museums is a powerful museum complex bringing together artifacts from many different periods. It stands out as a stop for visitors looking for a more in-depth, content-rich experience.",
  },
  {
    match: "sağlık müzesi",
    tr: "Sağlık Müzesi, tıp ve sağlık tarihiyle ilgili daha niş bir müze deneyimi sunar. Klasik büyük duraklara göre daha sakin ama içerik açısından zengin bir ziyaret noktasıdır.",
    en: "The Health Museum offers a niche museum experience focused on the history of medicine and health. It is quieter than the classic major stops but rich in content.",
  },
  {
    match: "eiffel tower",
    tr: "Eiffel Tower, Paris'in en tanınan simgesidir ve şehrin panoramik görünümünü sunar. Paris deneyimini tamamlayan en önemli duraklardan biri olduğu için ziyaret edilmeye değerdir.",
    en: "The Eiffel Tower is Paris's most recognizable landmark and offers a panoramic view of the city. It is worth visiting as one of the essential stops that complete the Paris experience.",
  },
  {
    match: "arc de triomphe",
    tr: "Arc de Triomphe, Fransız tarihinin önemli zaferlerini simgeleyen anıtsal bir yapıdır. Champs-Élysées aksının sonunda yer alması nedeniyle hem tarihi hem de görsel açıdan güçlü bir duraktır.",
    en: "The Arc de Triomphe is a monumental structure symbolizing key victories in French history. Positioned at the end of the Champs-Élysées axis, it is a strong stop both historically and visually.",
  },
  {
    match: "musee d'orsay",
    tr: "Musee d'Orsay, empresyonist ve post-empresyonist eserleriyle Paris'in en önemli sanat müzelerinden biridir. Özellikle Monet, Van Gogh ve Degas gibi sanatçıların eserlerini görmek için öne çıkar.",
    en: "Musée d'Orsay is one of Paris's premier art museums, celebrated for its Impressionist and Post-Impressionist collection. It is the place to go to see works by artists such as Monet, Van Gogh, and Degas.",
  },
  {
    match: "musée d'orsay",
    tr: "Musee d'Orsay, empresyonist ve post-empresyonist eserleriyle Paris'in en önemli sanat müzelerinden biridir. Özellikle Monet, Van Gogh ve Degas gibi sanatçıların eserlerini görmek için öne çıkar.",
    en: "Musée d'Orsay is one of Paris's premier art museums, celebrated for its Impressionist and Post-Impressionist collection. It is the place to go to see works by artists such as Monet, Van Gogh, and Degas.",
  },
  {
    match: "louvre museum",
    tr: "Louvre Museum, dünyanın en büyük ve en bilinen müzelerinden biridir. Geniş koleksiyonu ve ikonik eserleri sayesinde Paris'te mutlaka görülmesi gereken kültürel duraklardan biridir.",
    en: "The Louvre is one of the world's largest and best-known museums, housing an iconic collection. Thanks to its vast holdings and iconic works, it is one of the must-see cultural stops in Paris.",
  },
  {
    match: "louvre",
    tr: "Louvre Museum, dünyanın en büyük ve en bilinen müzelerinden biridir. Geniş koleksiyonu ve ikonik eserleri sayesinde Paris'te mutlaka görülmesi gereken kültürel duraklardan biridir.",
    en: "The Louvre is one of the world's largest and best-known museums, housing an iconic collection. Thanks to its vast holdings and iconic works, it is one of the must-see cultural stops in Paris.",
  },
];

function normalizeText(value) {
  return (value || "")
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export function estimateVisitMinutes(place) {
  const kinds = (place.kinds || "").toLowerCase();

  if (kinds.includes("museum")) return 90;
  if (kinds.includes("park") || kinds.includes("natural")) return 60;
  if (kinds.includes("heritage") || kinds.includes("historic") || kinds.includes("tourism.sights")) return 75;
  if (kinds.includes("cafe") || kinds.includes("restaurant") || kinds.includes("bar")) return 50;
  return 45;
}

export function formatVisitTime(place, lang = "tr") {
  const totalMinutes = estimateVisitMinutes(place);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (lang === "en") {
    if (!hours) return `${minutes} min`;
    if (!minutes) return `${hours} hr`;
    return `${hours} hr ${minutes} min`;
  }

  if (!hours) return `${minutes} dk`;
  if (!minutes) return `${hours} saat`;
  return `${hours} saat ${minutes} dk`;
}

export function buildPlaceReason(place, lang = "tr") {
  const labels = getPlaceCategoryLabels(place.kinds, 2, lang);
  const primaryLabel = labels[0];

  if (lang === "en") {
    if (place.is_landmark) {
      return "This stop is one of the city's iconic landmarks and was added to your route.";
    }
    if ((place.score || 0) >= 80 && primaryLabel) {
      return `A strong pick in the ${primaryLabel} category that fits well into your route.`;
    }
    if (primaryLabel) {
      return `Suggested because it matches the ${primaryLabel} category and is close to your route.`;
    }
    return "Suggested based on your interests and proximity to the route.";
  }

  if (place.is_landmark) {
    return "Bu durak, şehrin öne çıkan simgelerinden biri olduğu için rotaya eklendi.";
  }
  if ((place.score || 0) >= 80 && primaryLabel) {
    return `${primaryLabel} kategorisinde güçlü bir seçenek olduğu ve rota ile uyumlu göründüğü için önerildi.`;
  }
  if (primaryLabel) {
    return `${primaryLabel} kategorisine uyduğu ve mevcut rota akışına yakın durduğu için önerildi.`;
  }
  return "Seçtiğin ilgi alanları ve rota yakınlığı dikkate alınarak önerildi.";
}

export function getPlaceStory(place, lang = "tr") {
  const normalizedName = normalizeText(place?.name);
  const story = PLACE_STORIES.find((item) => normalizedName.includes(normalizeText(item.match)));
  return story?.[lang] || story?.tr || "";
}

export function shouldShowPlaceStory(place) {
  const kinds = (place?.kinds || "").toLowerCase();
  return Boolean(
    place?.is_landmark ||
      kinds.includes("museum") ||
      kinds.includes("heritage") ||
      kinds.includes("historic") ||
      getPlaceStory(place)
  );
}
