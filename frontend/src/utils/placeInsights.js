import { getPlaceCategoryLabels } from "./placeCategories";

const PLACE_STORIES = [
  {
    match: "ayasofya",
    text: "Ayasofya, Bizans döneminde katedral olarak inşa edildi ve yüzyıllar boyunca İstanbul'un en önemli simgelerinden biri oldu. Mimari ölçeği ve tarihsel dönüşümü nedeniyle şehrin en dikkat çekici duraklarından biridir.",
  },
  {
    match: "yerebatan",
    text: "Yerebatan Sarnıcı, Bizans döneminden kalan etkileyici bir yer altı su yapısıdır. Sütunlu atmosferi ve tarihi dokusu nedeniyle İstanbul gezilerinde en çok merak edilen duraklardan biridir.",
  },
  {
    match: "binbirdirek",
    text: "Binbirdirek Sarnıcı, İstanbul'un geç antik dönem su yapılarından biridir. Yer altındaki kemerli yapısı ve taş dokusu, kısa ama güçlü bir tarihi deneyim sunar.",
  },
  {
    match: "topkapı sarayı",
    text: "Topkapı Sarayı, Osmanlı İmparatorluğu'nun uzun yıllar yönetim merkezi olarak kullanıldı. Saray avluları, koleksiyonları ve Boğaz manzarasıyla şehrin en önemli tarih duraklarından biridir.",
  },
  {
    match: "topkapi sarayi",
    text: "Topkapı Sarayı, Osmanlı İmparatorluğu'nun uzun yıllar yönetim merkezi olarak kullanıldı. Saray avluları, koleksiyonları ve Boğaz manzarasıyla şehrin en önemli tarih duraklarından biridir.",
  },
  {
    match: "galata kulesi",
    text: "Galata Kulesi, İstanbul siluetinin en tanınan yapılarından biridir. Tarihi kule kimliği ve çevresindeki yoğun kent dokusu nedeniyle hem kültürel hem görsel açıdan öne çıkar.",
  },
  {
    match: "arkeoloji",
    text: "İstanbul Arkeoloji Müzeleri, farklı dönemlere ait çok sayıda eseri bir araya getiren güçlü bir müze kompleksidir. Daha detaylı ve içerik odaklı bir ziyaret için öne çıkan duraklardan biridir.",
  },
  {
    match: "sağlık müzesi",
    text: "Sağlık Müzesi, tıp ve sağlık tarihiyle ilgili daha niş bir müze deneyimi sunar. Klasik büyük duraklara göre daha sakin ama içerik açısından zengin bir ziyaret noktasıdır.",
  },
  {
    match: "eiffel tower",
    text: "Eiffel Tower, Paris'in en tanınan simgesidir ve şehrin panoramik görünümünü sunar. Paris deneyimini tamamlayan en önemli duraklardan biri olduğu için ziyaret edilmeye değerdir.",
  },
  {
    match: "arc de triomphe",
    text: "Arc de Triomphe, Fransız tarihinin önemli zaferlerini simgeleyen anıtsal bir yapıdır. Champs-Élysées aksının sonunda yer alması nedeniyle hem tarihi hem de görsel açıdan güçlü bir duraktır.",
  },
  {
    match: "musee d'orsay",
    text: "Musee d'Orsay, empresyonist ve post-empresyonist eserleriyle Paris'in en önemli sanat müzelerinden biridir. Özellikle Monet, Van Gogh ve Degas gibi sanatçıların eserlerini görmek için öne çıkar.",
  },
  {
    match: "musée d'orsay",
    text: "Musee d'Orsay, empresyonist ve post-empresyonist eserleriyle Paris'in en önemli sanat müzelerinden biridir. Özellikle Monet, Van Gogh ve Degas gibi sanatçıların eserlerini görmek için öne çıkar.",
  },
  {
    match: "louvre museum",
    text: "Louvre Museum, dünyanın en büyük ve en bilinen müzelerinden biridir. Geniş koleksiyonu ve ikonik eserleri sayesinde Paris'te mutlaka görülmesi gereken kültürel duraklardan biridir.",
  },
  {
    match: "louvre",
    text: "Louvre Museum, dünyanın en büyük ve en bilinen müzelerinden biridir. Geniş koleksiyonu ve ikonik eserleri sayesinde Paris'te mutlaka görülmesi gereken kültürel duraklardan biridir.",
  },
];

function normalizeText(value) {
  return (value || "")
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function estimateVisitMinutes(place) {
  const kinds = (place.kinds || "").toLowerCase();

  if (kinds.includes("museum")) return 90;
  if (kinds.includes("park") || kinds.includes("natural")) return 60;
  if (kinds.includes("heritage") || kinds.includes("historic") || kinds.includes("tourism.sights")) return 75;
  if (kinds.includes("cafe") || kinds.includes("restaurant") || kinds.includes("bar")) return 50;
  return 45;
}

export function formatVisitTime(place) {
  const totalMinutes = estimateVisitMinutes(place);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (!hours) {
    return `${minutes} dk`;
  }

  if (!minutes) {
    return `${hours} saat`;
  }

  return `${hours} saat ${minutes} dk`;
}

export function buildPlaceReason(place) {
  const labels = getPlaceCategoryLabels(place.kinds, 2);
  const primaryLabel = labels[0];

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

export function getPlaceStory(place) {
  const normalizedName = normalizeText(place?.name);
  const story = PLACE_STORIES.find((item) => normalizedName.includes(normalizeText(item.match)));
  return story?.text || "";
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
