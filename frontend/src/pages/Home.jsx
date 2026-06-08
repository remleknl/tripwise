import { useEffect, useRef, useState } from "react";
import {
  createPlan,
  createFavorite,
  changePassword,
  deleteFavorite,
  deleteSavedPlan,
  getMe,
  getSavedPlan,
  listFavorites,
  listSavedPlans,
  login,
  logout,
  refreshToken,
  register,
  savePlan,
  updateProfile,
} from "../api/client";
import FavoriteDetail from "./FavoriteDetail";
import MapView from "../components/MapView";
import SavedPlanDetail from "./SavedPlanDetail";
import TopBar from "../components/TopBar";
import { getPlaceCategoryLabels } from "../utils/placeCategories";
import {
  estimateVisitMinutes,
  formatVisitTime,
  getPlaceStory,
  shouldShowPlaceStory,
} from "../utils/placeInsights";
import { getDisplayPlaceName } from "../utils/placeNames";

const CITY_OPTIONS_BY_COUNTRY = {
  Australia: [
    { value: "Brisbane", label: "Brisbane" },
    { value: "Melbourne", label: "Melbourne" },
    { value: "Sydney", label: "Sidney" },
  ],
  Austria: [
    { value: "Innsbruck", label: "Innsbruck" },
    { value: "Salzburg", label: "Salzburg" },
    { value: "Vienna", label: "Viyana" },
  ],
  Canada: [
    { value: "Montreal", label: "Montreal" },
    { value: "Toronto", label: "Toronto" },
    { value: "Vancouver", label: "Vancouver" },
  ],
  "Czech Republic": [
    { value: "Brno", label: "Brno" },
    { value: "Cesky Krumlov", label: "Cesky Krumlov" },
    { value: "Prague", label: "Prag" },
  ],
  France: [
    { value: "Lyon", label: "Lyon" },
    { value: "Marseille", label: "Marsilya" },
    { value: "Nice", label: "Nisa" },
    { value: "Paris", label: "Paris" },
  ],
  Germany: [
    { value: "Berlin", label: "Berlin" },
    { value: "Cologne", label: "Koln" },
    { value: "Hamburg", label: "Hamburg" },
    { value: "Munich", label: "Munih" },
  ],
  Greece: [
    { value: "Athens", label: "Atina" },
    { value: "Santorini", label: "Santorini" },
    { value: "Thessaloniki", label: "Selanik" },
  ],
  Italy: [
    { value: "Florence", label: "Floransa" },
    { value: "Milan", label: "Milano" },
    { value: "Rome", label: "Roma" },
    { value: "Venice", label: "Venedik" },
  ],
  Japan: [
    { value: "Kyoto", label: "Kyoto" },
    { value: "Osaka", label: "Osaka" },
    { value: "Sapporo", label: "Sapporo" },
    { value: "Tokyo", label: "Tokyo" },
  ],
  Netherlands: [
    { value: "Amsterdam", label: "Amsterdam" },
    { value: "Rotterdam", label: "Rotterdam" },
    { value: "The Hague", label: "Lahey" },
    { value: "Utrecht", label: "Utrecht" },
  ],
  Portugal: [
    { value: "Lisbon", label: "Lizbon" },
    { value: "Porto", label: "Porto" },
    { value: "Sintra", label: "Sintra" },
  ],
  Spain: [
    { value: "Barcelona", label: "Barcelona" },
    { value: "Madrid", label: "Madrid" },
    { value: "Seville", label: "Sevilla" },
    { value: "Valencia", label: "Valencia" },
  ],
  Switzerland: [
    { value: "Geneva", label: "Cenevre" },
    { value: "Lucerne", label: "Lucerne" },
    { value: "Zurich", label: "Zurih" },
  ],
  Thailand: [
    { value: "Bangkok", label: "Bangkok" },
    { value: "Chiang Mai", label: "Chiang Mai" },
    { value: "Phuket", label: "Phuket" },
  ],
  Turkey: [
    { value: "Ankara", label: "Ankara" },
    { value: "Antalya", label: "Antalya" },
    { value: "Bursa", label: "Bursa" },
    { value: "Cappadocia", label: "Kapadokya" },
    { value: "Istanbul", label: "Istanbul" },
    { value: "Izmir", label: "Izmir" },
  ],
  "United Arab Emirates": [
    { value: "Abu Dhabi", label: "Abu Dabi" },
    { value: "Dubai", label: "Dubai" },
    { value: "Sharjah", label: "Sharjah" },
  ],
  "United Kingdom": [
    { value: "Edinburgh", label: "Edinburgh" },
    { value: "Liverpool", label: "Liverpool" },
    { value: "London", label: "Londra" },
    { value: "Manchester", label: "Manchester" },
  ],
  "United States": [
    { value: "Chicago", label: "Chicago" },
    { value: "Los Angeles", label: "Los Angeles" },
    { value: "New York", label: "New York" },
    { value: "San Francisco", label: "San Francisco" },
  ],
};

const COUNTRY_OPTIONS = [
  { value: "Australia", label: "Avustralya" },
  { value: "Austria", label: "Avusturya" },
  { value: "Canada", label: "Kanada" },
  { value: "Czech Republic", label: "Çekya" },
  { value: "France", label: "Fransa" },
  { value: "Germany", label: "Almanya" },
  { value: "Greece", label: "Yunanistan" },
  { value: "Italy", label: "Italya" },
  { value: "Japan", label: "Japonya" },
  { value: "Netherlands", label: "Hollanda" },
  { value: "Portugal", label: "Portekiz" },
  { value: "Spain", label: "İspanya" },
  { value: "Switzerland", label: "İsviçre" },
  { value: "Thailand", label: "Tayland" },
  { value: "Turkey", label: "Türkiye" },
  { value: "United Arab Emirates", label: "Birleşik Arap Emirlikleri" },
  { value: "United Kingdom", label: "Birleşik Krallık" },
  { value: "United States", label: "Amerika Birleşik Devletleri" },
];

const DISTRICT_OPTIONS_BY_CITY = {
  Istanbul: [
    { value: "", label: "Şehir geneli" },
    { value: "Balat", label: "Balat" },
    { value: "Besiktas", label: "Beşiktaş" },
    { value: "Galata", label: "Galata" },
    { value: "Kadikoy", label: "Kadıköy" },
    { value: "Karakoy", label: "Karaköy" },
    { value: "Moda", label: "Moda" },
    { value: "Nisantasi", label: "Nişantaşı" },
    { value: "Ortakoy", label: "Ortaköy" },
    { value: "Sultanahmet", label: "Sultanahmet" },
    { value: "Uskudar", label: "Üsküdar" },
  ],
  Ankara: [
    { value: "", label: "Şehir geneli" },
    { value: "Cankaya", label: "Çankaya" },
    { value: "Kizilay", label: "Kızılay" },
    { value: "Ulus", label: "Ulus" },
  ],
  Izmir: [
    { value: "", label: "Şehir geneli" },
    { value: "Alsancak", label: "Alsancak" },
    { value: "Karsiyaka", label: "Karşıyaka" },
    { value: "Konak", label: "Konak" },
  ],
  London: [
    { value: "", label: "Şehir geneli" },
    { value: "Camden", label: "Camden" },
    { value: "Shoreditch", label: "Shoreditch" },
    { value: "Westminster", label: "Westminster" },
  ],
  Paris: [
    { value: "", label: "Şehir geneli" },
    { value: "Le Marais", label: "Le Marais" },
    { value: "Montmartre", label: "Montmartre" },
    { value: "Saint-Germain-des-Pres", label: "Saint-Germain-des-Prés" },
  ],
};

function getCountryLabel(countryValue) {
  return COUNTRY_OPTIONS.find((option) => option.value === countryValue)?.label || countryValue;
}

function getCityLabel(countryValue, cityValue) {
  return (
    CITY_OPTIONS_BY_COUNTRY[countryValue]?.find((option) => option.value === cityValue)?.label || cityValue
  );
}

function getDistrictLabel(cityValue, districtValue) {
  return (
    DISTRICT_OPTIONS_BY_CITY[cityValue]?.find((option) => option.value === districtValue)?.label ||
    districtValue
  );
}

function CategoryPills({ kinds, hideLandmark = false }) {
  const labels = getPlaceCategoryLabels(kinds).filter(
    (label) => !(hideLandmark && label === "Öne çıkan yer")
  );

  if (!labels.length) {
    return <p className="category-fallback">Kategori bilgisi yok</p>;
  }

  return (
    <div className="category-pill-row">
      {labels.map((label) => (
        <span key={label} className="category-pill">
          {label}
        </span>
      ))}
    </div>
  );
}

function getTodayIso() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

const INTEREST_OPTIONS = [
  { value: "museums", label: "Muzeler" },
  { value: "historic", label: "Tarihi Yerler" },
  { value: "nature", label: "Doga" },
  { value: "parks", label: "Parklar" },
  { value: "cafes", label: "Kafeler" },
  { value: "restaurants", label: "Restoranlar" },
  { value: "shopping", label: "Alışveriş" },
  { value: "art", label: "Sanat" },
];

const INTENSITY_OPTIONS = [
  { value: "relaxed", label: "Rahat" },
  { value: "balanced", label: "Dengeli" },
  { value: "packed", label: "Dolu" },
];

function haversineKm(a, b) {
  const toRadians = (value) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function buildMetrics(routePlaces) {
  const distanceKm =
    routePlaces.length < 2
      ? 0
      : routePlaces.reduce((sum, place, index) => {
          if (index === routePlaces.length - 1) {
            return sum;
          }
          return sum + haversineKm(place, routePlaces[index + 1]);
        }, 0);

  const roundedDistance = Number(distanceKm.toFixed(2));
  const estimatedWalkMinutes = roundedDistance ? Math.round((roundedDistance / 4.5) * 60) : 0;
  const estimatedVisitMinutes = routePlaces.reduce((sum, place) => sum + estimateVisitMinutes(place), 0);

  return {
    distance_km: roundedDistance,
    estimated_walk_minutes: estimatedWalkMinutes,
    estimated_visit_minutes: estimatedVisitMinutes,
    estimated_total_minutes: estimatedWalkMinutes + estimatedVisitMinutes,
  };
}

function flattenDayPlans(dayPlanList) {
  return dayPlanList.flatMap((dayPlan) => dayPlan.places);
}

export default function Home() {
  const today = getTodayIso();
  const resultsRef = useRef(null);
  const [authMode, setAuthMode] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [refreshTokenValue, setRefreshTokenValue] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [authMessage, setAuthMessage] = useState("");
  const [profileName, setProfileName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [city, setCity] = useState("Istanbul");
  const [cityInput, setCityInput] = useState(getCityLabel("Turkey", "Istanbul"));
  const [district, setDistrict] = useState("");
  const [districtInput, setDistrictInput] = useState(getDistrictLabel("Istanbul", ""));
  const [country, setCountry] = useState("Turkey");
  const [countryInput, setCountryInput] = useState(getCountryLabel("Turkey"));
  const [selectedInterests, setSelectedInterests] = useState(["museums"]);
  const [intensity, setIntensity] = useState("balanced");
  const [days, setDays] = useState(1);
  const [startDate, setStartDate] = useState(today);
  const [radiusM] = useState(3000);
  const [route, setRoute] = useState([]);
  const [places, setPlaces] = useState([]);
  const [unusedPlaces, setUnusedPlaces] = useState([]);
  const [dayPlans, setDayPlans] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [alternatives, setAlternatives] = useState([]);
  const [selectedRouteKey, setSelectedRouteKey] = useState("primary");
  const [weather, setWeather] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [savedPlans, setSavedPlans] = useState([]);
  const [savedPlansQuery, setSavedPlansQuery] = useState("");
  const [savedPlansCityFilter, setSavedPlansCityFilter] = useState("");
  const [savedPlansSort, setSavedPlansSort] = useState("newest");
  const [favoritesQuery, setFavoritesQuery] = useState("");
  const [favoritesSort, setFavoritesSort] = useState("newest");
  const [activeScreen, setActiveScreen] = useState("dashboard");
  const [activeSection, setActiveSection] = useState("routes");
  const [customRouteOptions, setCustomRouteOptions] = useState({});
  const [draggedStop, setDraggedStop] = useState(null);
  const [hoveredPlace, setHoveredPlace] = useState(null);
  const [detailSavedPlan, setDetailSavedPlan] = useState(null);
  const [detailFavorite, setDetailFavorite] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [isCountryMenuOpen, setIsCountryMenuOpen] = useState(false);
  const [highlightedCountryIndex, setHighlightedCountryIndex] = useState(0);
  const [isCityMenuOpen, setIsCityMenuOpen] = useState(false);
  const [highlightedCityIndex, setHighlightedCityIndex] = useState(0);
  const [isDistrictMenuOpen, setIsDistrictMenuOpen] = useState(false);
  const [highlightedDistrictIndex, setHighlightedDistrictIndex] = useState(0);
  const filteredCountryOptions = countryInput
    ? COUNTRY_OPTIONS.filter((option) =>
        option.label.toLowerCase().includes(countryInput.toLowerCase())
      )
    : COUNTRY_OPTIONS;
  const cityOptions = CITY_OPTIONS_BY_COUNTRY[country] || [];
  const selectedCountryHasCityOptions = cityOptions.length > 0;
  const filteredCityOptions = cityInput
    ? cityOptions.filter((option) => option.label.toLowerCase().includes(cityInput.toLowerCase()))
    : cityOptions;
  const districtOptions = DISTRICT_OPTIONS_BY_CITY[city] || [{ value: "", label: "Şehir geneli" }];
  const filteredDistrictOptions = districtInput
    ? districtOptions.filter((option) =>
        option.label.toLowerCase().includes(districtInput.toLowerCase())
      )
    : districtOptions;

  const toggleInterest = (value) => {
    setSelectedInterests((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    );
  };

  useEffect(() => {
    if (!selectedCountryHasCityOptions) {
      return;
    }

    const isCurrentCityValid = cityOptions.some((option) => option.value === city);
    if (!isCurrentCityValid) {
      setCity(cityOptions[0].value);
      setCityInput(cityOptions[0].label);
    }
    setDistrict("");
    setDistrictInput("Şehir geneli");
    setHighlightedCityIndex(0);
  }, [country]);

  useEffect(() => {
    setDistrict("");
    setDistrictInput(getDistrictLabel(city, ""));
    setHighlightedDistrictIndex(0);
  }, [city]);

  useEffect(() => {
    setHighlightedCityIndex(0);
  }, [cityInput]);

  useEffect(() => {
    setHighlightedCountryIndex(0);
  }, [countryInput]);

  useEffect(() => {
    setHighlightedDistrictIndex(0);
  }, [districtInput]);

  useEffect(() => {
    if (startDate < today) {
      setStartDate(today);
    }
  }, [startDate, today]);

  const visibleCountryOptions = filteredCountryOptions.length ? filteredCountryOptions : COUNTRY_OPTIONS;
  const visibleCityOptions = filteredCityOptions.length ? filteredCityOptions : cityOptions;
  const visibleDistrictOptions = filteredDistrictOptions.length ? filteredDistrictOptions : districtOptions;

  const selectCountryOption = (nextCountry) => {
    setCountry(nextCountry);
    setCountryInput(getCountryLabel(nextCountry));
    setIsCountryMenuOpen(false);
    setHighlightedCountryIndex(0);
  };

  const selectCityOption = (nextCity) => {
    setCity(nextCity);
    setCityInput(getCityLabel(country, nextCity));
    setIsCityMenuOpen(false);
    setHighlightedCityIndex(0);
  };

  const selectDistrictOption = (nextDistrict) => {
    setDistrict(nextDistrict);
    setDistrictInput(getDistrictLabel(city, nextDistrict));
    setIsDistrictMenuOpen(false);
    setHighlightedDistrictIndex(0);
  };

  const handleCountryKeyDown = (e) => {
    if (!visibleCountryOptions.length) {
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsCountryMenuOpen(true);
      setHighlightedCountryIndex((current) => (current + 1) % visibleCountryOptions.length);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setIsCountryMenuOpen(true);
      setHighlightedCountryIndex((current) =>
        current === 0 ? visibleCountryOptions.length - 1 : current - 1
      );
      return;
    }

    if (e.key === "Enter" && isCountryMenuOpen) {
      e.preventDefault();
      selectCountryOption(visibleCountryOptions[highlightedCountryIndex].value);
      return;
    }

    if (e.key === "Escape") {
      setIsCountryMenuOpen(false);
    }
  };

  const handleCityKeyDown = (e) => {
    if (!visibleCityOptions.length) {
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsCityMenuOpen(true);
      setHighlightedCityIndex((current) => (current + 1) % visibleCityOptions.length);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setIsCityMenuOpen(true);
      setHighlightedCityIndex((current) =>
        current === 0 ? visibleCityOptions.length - 1 : current - 1
      );
      return;
    }

    if (e.key === "Enter" && isCityMenuOpen) {
      e.preventDefault();
      selectCityOption(visibleCityOptions[highlightedCityIndex].value);
      return;
    }

    if (e.key === "Escape") {
      setIsCityMenuOpen(false);
    }
  };

  const handleDistrictKeyDown = (e) => {
    if (!visibleDistrictOptions.length) {
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsDistrictMenuOpen(true);
      setHighlightedDistrictIndex((current) => (current + 1) % visibleDistrictOptions.length);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setIsDistrictMenuOpen(true);
      setHighlightedDistrictIndex((current) =>
        current === 0 ? visibleDistrictOptions.length - 1 : current - 1
      );
      return;
    }

    if (e.key === "Enter" && isDistrictMenuOpen) {
      e.preventDefault();
      selectDistrictOption(visibleDistrictOptions[highlightedDistrictIndex].value);
      return;
    }

    if (e.key === "Escape") {
      setIsDistrictMenuOpen(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const payload = {
        city,
        country: country.trim() || undefined,
        district: district.trim() || undefined,
        start_date: startDate,
        intensity,
        interests: selectedInterests,
        days,
        radius_m: radiusM,
      };
      const data = await createPlan(payload);
      setPlaces(data.places || []);
      setUnusedPlaces(data.unused_places || []);
      setRoute(data.route || []);
      setDayPlans(data.day_plans || []);
      setMetrics(data.metrics || null);
      setAlternatives(data.alternatives || []);
      setWeather(data.weather || []);
      setSelectedRouteKey("primary");
      setCustomRouteOptions({});
      setHoveredPlace(null);
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (e2) {
      setPlaces([]);
      setUnusedPlaces([]);
      setRoute([]);
      setDayPlans([]);
      setMetrics(null);
      setAlternatives([]);
      setWeather([]);
      setCustomRouteOptions({});
      setHoveredPlace(null);
      setErr(e2.message || "Hata");
    } finally {
      setLoading(false);
    }
  };

  const baseRouteOptions = [
    { key: "primary", label: "Ana Rota", route, dayPlans, metrics },
    ...alternatives.map((option, index) => ({
      key: `alt-${index}`,
      label: option.label,
      route: option.route || [],
      dayPlans: option.day_plans || [],
      metrics: option.metrics || null,
    })),
  ].filter((option) => option.route.length > 0);

  const routeOptions = baseRouteOptions.map((option) => ({
    ...option,
    unusedPlaces,
    ...(customRouteOptions[option.key] || {}),
  }));

  const activeRouteOption =
    routeOptions.find((option) => option.key === selectedRouteKey) || routeOptions[0] || null;
  const selectedInterestLabels = INTEREST_OPTIONS.filter((option) =>
    selectedInterests.includes(option.value)
  );
  const selectedIntensityLabel =
    INTENSITY_OPTIONS.find((option) => option.value === intensity)?.label || "Dengeli";
  const displayLocation = country
    ? `${district ? `${getDistrictLabel(city, district)}, ` : ""}${getCityLabel(country, city)}, ${getCountryLabel(country)}`
    : cityInput;

  const placesMatch = (a, b) =>
    a.name === b.name &&
    Number(a.lat).toFixed(5) === Number(b.lat).toFixed(5) &&
    Number(a.lon).toFixed(5) === Number(b.lon).toFixed(5);

  const getReplacementCandidates = (place, routeKey) => {
    const routeOption = routeOptions.find((option) => option.key === routeKey);
    if (!routeOption) {
      return [];
    }

    const activePlaces = routeOption.route || [];
    const pool = routeOption.unusedPlaces || [];
    const currentLabels = getPlaceCategoryLabels(place.kinds, 4);

    return pool
      .filter((candidate) => !activePlaces.some((activePlace) => placesMatch(activePlace, candidate)))
      .map((candidate) => {
        const candidateLabels = getPlaceCategoryLabels(candidate.kinds, 4);
        const sharedLabels = candidateLabels.filter((label) => currentLabels.includes(label)).length;
        const distance = haversineKm(place, candidate);
        return {
          ...candidate,
          _sharedLabels: sharedLabels,
          _distance: distance,
        };
      })
      .sort((a, b) => {
        if (b._sharedLabels !== a._sharedLabels) {
          return b._sharedLabels - a._sharedLabels;
        }
        if (a._distance !== b._distance) {
          return a._distance - b._distance;
        }
        return (b.score || 0) - (a.score || 0);
      })
      .slice(0, 3);
  };

  const loadSavedPlans = async () => {
    if (!currentUser || !authToken) {
      setSavedPlans([]);
      return;
    }
    try {
      const data = await listSavedPlans(authToken, {
        q: savedPlansQuery,
        city: savedPlansCityFilter,
      });
      const sorted = [...(data || [])].sort((a, b) => {
        if (savedPlansSort === "title") return a.title.localeCompare(b.title);
        if (savedPlansSort === "city") return a.city.localeCompare(b.city);
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
      setSavedPlans(sorted);
    } catch (loadErr) {
      setErr(loadErr.message || "Kayıtlı planlar alınamadı");
    }
  };

  const loadFavorites = async () => {
    if (!currentUser || !authToken) {
      setFavorites([]);
      return;
    }
    try {
      const data = await listFavorites(authToken, { q: favoritesQuery });
      const sorted = [...(data || [])].sort((a, b) => {
        if (favoritesSort === "name") return a.name.localeCompare(b.name);
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
      setFavorites(sorted);
    } catch (loadErr) {
      setErr(loadErr.message || "Favoriler alinamadi");
    }
  };

  const handleSavePlan = async () => {
    if (!currentUser) {
      setSaveMessage("Plan kaydetmek icin giris yap.");
      return;
    }
    if (!activeRouteOption || !metrics) {
      setSaveMessage("Kaydedilecek plan yok.");
      return;
    }

    try {
      const saved = await savePlan({
        title: `${displayLocation} - ${activeRouteOption.label}`,
        city: displayLocation,
        interests: selectedInterests,
        days,
        radius_m: radiusM,
        route_label: activeRouteOption.label,
        plan: {
          start_date: startDate,
          intensity,
          places,
          unused_places: activeRouteOption.unusedPlaces || unusedPlaces,
          route: activeRouteOption.route,
          day_plans: activeRouteOption.dayPlans,
          metrics: activeRouteOption.metrics,
          alternatives: [],
          weather,
        },
      }, authToken);
      setSaveMessage(`Kaydedildi: ${saved.title}`);
      await loadSavedPlans();
    } catch (saveErr) {
      setSaveMessage(saveErr.message || "Plan kaydedilemedi");
    }
  };

  const handleOpenSavedPlan = async (id) => {
    try {
      const saved = await getSavedPlan(id, authToken);
      const savedPlan = saved.plan;
      setCity(saved.city);
      setCityInput(saved.city);
      setCountry("");
      setCountryInput("");
      setDistrict("");
      setDistrictInput("Şehir geneli");
      setSelectedInterests(saved.interests);
      setIntensity(savedPlan.intensity || "balanced");
      setDays(saved.days);
      setStartDate(savedPlan.start_date || today);
      setPlaces(savedPlan.places || []);
      setUnusedPlaces(savedPlan.unused_places || []);
      setRoute(savedPlan.route || []);
      setDayPlans(savedPlan.day_plans || []);
      setMetrics(savedPlan.metrics || null);
      setAlternatives(savedPlan.alternatives || []);
      setWeather(savedPlan.weather || []);
      setSelectedRouteKey("primary");
      setCustomRouteOptions({});
      setHoveredPlace(null);
      setSaveMessage(`Yuklendi: ${saved.title}`);
      setActiveScreen("dashboard");
    } catch (openErr) {
      setSaveMessage(openErr.message || "Kayıtlı plan açılamadı");
    }
  };

  const handleDeleteSavedPlan = async (id) => {
    try {
      await deleteSavedPlan(id, authToken);
      setSaveMessage("Kayıtlı plan silindi.");
      await loadSavedPlans();
    } catch (deleteErr) {
      setSaveMessage(deleteErr.message || "Kayıtlı plan silinemedi");
    }
  };

  useEffect(() => {
    loadSavedPlans();
    loadFavorites();
  }, [currentUser, authToken, savedPlansQuery, savedPlansCityFilter, savedPlansSort, favoritesQuery, favoritesSort]);

  useEffect(() => {
    const storedToken = window.localStorage.getItem("tripwise_auth_token");
    const storedRefreshToken = window.localStorage.getItem("tripwise_refresh_token");
    if (!storedToken && !storedRefreshToken) {
      return;
    }

    const restore = storedToken
      ? getMe(storedToken)
      : Promise.reject(new Error("access token missing"));

    restore
      .then((user) => {
        setAuthToken(storedToken);
        setRefreshTokenValue(storedRefreshToken || "");
        setCurrentUser(user);
        setProfileName(user.name);
      })
      .catch(async () => {
        if (!storedRefreshToken) {
          window.localStorage.removeItem("tripwise_auth_token");
          return;
        }
        try {
          const refreshed = await refreshToken(storedRefreshToken);
          setAuthToken(refreshed.access_token);
          setRefreshTokenValue(refreshed.refresh_token);
          setCurrentUser(refreshed.user);
          setProfileName(refreshed.user.name);
          window.localStorage.setItem("tripwise_auth_token", refreshed.access_token);
          window.localStorage.setItem("tripwise_refresh_token", refreshed.refresh_token);
        } catch {
          window.localStorage.removeItem("tripwise_auth_token");
          window.localStorage.removeItem("tripwise_refresh_token");
        }
      });
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthMessage("");

    try {
      const authResult =
        authMode === "register"
          ? await register({ name: authName, email: authEmail, password: authPassword })
          : await login({ email: authEmail, password: authPassword });
      setAuthToken(authResult.access_token);
      setRefreshTokenValue(authResult.refresh_token);
      setCurrentUser(authResult.user);
      setProfileName(authResult.user.name);
      window.localStorage.setItem("tripwise_auth_token", authResult.access_token);
      window.localStorage.setItem("tripwise_refresh_token", authResult.refresh_token);
      setAuthMessage(`${authMode === "register" ? "Kayıt" : "Giriş"} başarılı.`);
      setAuthPassword("");
    } catch (authErr) {
      setAuthMessage(authErr.message || "Kimlik dogrulama hatasi");
    }
  };

  const handleLogout = async () => {
    if (refreshTokenValue) {
      try {
        await logout(refreshTokenValue);
      } catch {
      }
    }
    setAuthToken("");
    setRefreshTokenValue("");
    setCurrentUser(null);
    setProfileName("");
    setCurrentPassword("");
    setNewPassword("");
    setSavedPlans([]);
    setFavorites([]);
    window.localStorage.removeItem("tripwise_auth_token");
    window.localStorage.removeItem("tripwise_refresh_token");
    setAuthMessage("Çıkış yapıldı.");
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!authToken) return;
    try {
      const user = await updateProfile({ name: profileName }, authToken);
      setCurrentUser(user);
      setAuthMessage("Profil güncellendi.");
    } catch (profileErr) {
      setAuthMessage(profileErr.message || "Profil güncellenemedi");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!authToken) return;
    try {
      await changePassword(
        { current_password: currentPassword, new_password: newPassword },
        authToken
      );
      setCurrentPassword("");
      setNewPassword("");
      setAuthMessage("Şifre güncellendi.");
    } catch (passwordErr) {
      setAuthMessage(passwordErr.message || "Şifre güncellenemedi");
    }
  };

  const findFavorite = (place) =>
    favorites.find(
      (item) =>
        item.name === place.name &&
        Number(item.lat).toFixed(5) === Number(place.lat).toFixed(5) &&
        Number(item.lon).toFixed(5) === Number(place.lon).toFixed(5)
    );

  const handleFavoriteToggle = async (place) => {
    if (!currentUser) {
      setSaveMessage("Favori eklemek icin giris yap.");
      return;
    }

    const existing = findFavorite(place);
    try {
      if (existing) {
        await deleteFavorite(existing.id, authToken);
        setSaveMessage(`${getDisplayPlaceName(place)} favorilerden kaldirildi.`);
      } else {
        await createFavorite(
          {
            name: place.name,
            lat: place.lat,
            lon: place.lon,
            kinds: place.kinds,
          },
          authToken
        );
        setSaveMessage(`${getDisplayPlaceName(place)} favorilere eklendi.`);
      }
      await loadFavorites();
    } catch (favoriteErr) {
      setSaveMessage(favoriteErr.message || "Favori islemi basarisiz");
    }
  };

  const openSavedPlanDetail = async (id) => {
    try {
      const saved = await getSavedPlan(id, authToken);
      setDetailSavedPlan(saved);
      setActiveScreen("saved-plan-detail");
    } catch (openErr) {
      setSaveMessage(openErr.message || "Plan detayi acilamadi");
    }
  };

  const openFavoriteDetail = (favorite) => {
    setDetailFavorite(favorite);
    setActiveScreen("favorite-detail");
  };

  const handleSectionChange = (section) => {
    setActiveSection(section);
    setActiveScreen("dashboard");
  };

  const handleDragStart = (routeKey, dayIndex, itemIndex) => {
    setDraggedStop({ routeKey, dayIndex, itemIndex });
  };

  const applyReorderedDayPlans = (nextDayPlans) => {
    const normalizedDayPlans = nextDayPlans.map((dayPlan, index) => ({
      ...dayPlan,
      day: index + 1,
      metrics: buildMetrics(dayPlan.places),
    }));
    const nextRoute = flattenDayPlans(normalizedDayPlans);

    setCustomRouteOptions((current) => ({
      ...current,
      [selectedRouteKey]: {
        route: nextRoute,
        dayPlans: normalizedDayPlans,
        metrics: buildMetrics(nextRoute),
        unusedPlaces: current[selectedRouteKey]?.unusedPlaces || unusedPlaces,
      },
    }));
  };

  const handleReplacePlace = (routeKey, dayIndex, itemIndex, replacement) => {
    const routeOption = routeOptions.find((option) => option.key === routeKey);
    if (!routeOption) {
      return;
    }

    const nextDayPlans = routeOption.dayPlans.map((dayPlan) => ({
      ...dayPlan,
      places: [...dayPlan.places],
    }));

    const currentPlace = nextDayPlans[dayIndex]?.places[itemIndex];
    if (!currentPlace) {
      return;
    }

    nextDayPlans[dayIndex].places[itemIndex] = replacement;
    const nextRoute = flattenDayPlans(nextDayPlans);
    const currentPool = [...(routeOption.unusedPlaces || [])];
    const nextUnusedPlaces = currentPool.filter((item) => !placesMatch(item, replacement)).concat(currentPlace);

    setCustomRouteOptions((current) => ({
      ...current,
      [routeKey]: {
        route: nextRoute,
        dayPlans: nextDayPlans.map((dayPlan, index) => ({
          ...dayPlan,
          day: index + 1,
          metrics: buildMetrics(dayPlan.places),
        })),
        metrics: buildMetrics(nextRoute),
        unusedPlaces: nextUnusedPlaces,
      },
    }));
  };

  const moveStop = (targetDayIndex, targetItemIndex) => {
    if (!draggedStop || !activeRouteOption || draggedStop.routeKey !== selectedRouteKey) {
      return;
    }

    const nextDayPlans = activeRouteOption.dayPlans.map((dayPlan) => ({
      ...dayPlan,
      places: [...dayPlan.places],
    }));

    const sourcePlaces = nextDayPlans[draggedStop.dayIndex]?.places;
    const targetPlaces = nextDayPlans[targetDayIndex]?.places;
    if (!sourcePlaces || !targetPlaces) {
      return;
    }

    const [movedPlace] = sourcePlaces.splice(draggedStop.itemIndex, 1);
    if (!movedPlace) {
      return;
    }

    let insertionIndex = targetItemIndex;
    if (draggedStop.dayIndex === targetDayIndex && draggedStop.itemIndex < targetItemIndex) {
      insertionIndex -= 1;
    }

    targetPlaces.splice(Math.max(0, insertionIndex), 0, movedPlace);
    applyReorderedDayPlans(nextDayPlans);
    setDraggedStop(null);
  };

  const moveStopToDayEnd = (targetDayIndex) => {
    if (!draggedStop || !activeRouteOption || draggedStop.routeKey !== selectedRouteKey) {
      return;
    }

    const targetPlaces = activeRouteOption.dayPlans[targetDayIndex]?.places || [];
    moveStop(targetDayIndex, targetPlaces.length);
  };

  if (activeScreen === "saved-plan-detail" && detailSavedPlan) {
    return (
      <SavedPlanDetail
        topBar={
          <TopBar
            currentUser={currentUser}
            authMode={authMode}
            setAuthMode={setAuthMode}
            authName={authName}
            setAuthName={setAuthName}
            authEmail={authEmail}
            setAuthEmail={setAuthEmail}
            authPassword={authPassword}
            setAuthPassword={setAuthPassword}
            authMessage={authMessage}
            profileName={profileName}
            setProfileName={setProfileName}
            currentPassword={currentPassword}
            setCurrentPassword={setCurrentPassword}
            newPassword={newPassword}
            setNewPassword={setNewPassword}
            onAuthSubmit={handleAuthSubmit}
            onProfileUpdate={handleProfileUpdate}
            onPasswordChange={handlePasswordChange}
            onLogout={handleLogout}
            activeSection={activeSection}
            onSectionChange={handleSectionChange}
          />
        }
        plan={detailSavedPlan}
        onBack={() => setActiveScreen("dashboard")}
        onLoad={handleOpenSavedPlan}
        onDelete={handleDeleteSavedPlan}
      />
    );
  }

  if (activeScreen === "favorite-detail" && detailFavorite) {
    return (
      <FavoriteDetail
        topBar={
          <TopBar
            currentUser={currentUser}
            authMode={authMode}
            setAuthMode={setAuthMode}
            authName={authName}
            setAuthName={setAuthName}
            authEmail={authEmail}
            setAuthEmail={setAuthEmail}
            authPassword={authPassword}
            setAuthPassword={setAuthPassword}
            authMessage={authMessage}
            profileName={profileName}
            setProfileName={setProfileName}
            currentPassword={currentPassword}
            setCurrentPassword={setCurrentPassword}
            newPassword={newPassword}
            setNewPassword={setNewPassword}
            onAuthSubmit={handleAuthSubmit}
            onProfileUpdate={handleProfileUpdate}
            onPasswordChange={handlePasswordChange}
            onLogout={handleLogout}
            activeSection={activeSection}
            onSectionChange={handleSectionChange}
          />
        }
        favorite={detailFavorite}
        onBack={() => setActiveScreen("dashboard")}
        onDelete={handleFavoriteToggle}
      />
    );
  }

  return (
    <main className="page-shell">
      <TopBar
        currentUser={currentUser}
        authMode={authMode}
        setAuthMode={setAuthMode}
        authName={authName}
        setAuthName={setAuthName}
        authEmail={authEmail}
        setAuthEmail={setAuthEmail}
        authPassword={authPassword}
        setAuthPassword={setAuthPassword}
        authMessage={authMessage}
        profileName={profileName}
        setProfileName={setProfileName}
        currentPassword={currentPassword}
        setCurrentPassword={setCurrentPassword}
        newPassword={newPassword}
        setNewPassword={setNewPassword}
        onAuthSubmit={handleAuthSubmit}
        onProfileUpdate={handleProfileUpdate}
        onPasswordChange={handlePasswordChange}
        onLogout={handleLogout}
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
      />
      {activeSection === "routes" && (
        <>
      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Akıllı gezi rotası planlayıcı</p>
          <h1>Gideceğin şehri seç, TripWise sana uygun gezi rotasını oluştursun.</h1>
          <div className="hero-benefits">
            <article className="hero-benefit-card">
              <span className="hero-benefit-kicker">Sana uygun rota</span>
              <strong>Bir günde gerçekten gezilebilecek plan</strong>
              <p>Duraklar birbirine yakın seçilir; rota günlük süreye ve gezi temposuna göre dengelenir.</p>
            </article>
            <article className="hero-benefit-card">
              <span className="hero-benefit-kicker">İlgi alanına göre</span>
              <strong>Müze, kafe, park veya tarihi yer odaklı</strong>
              <p>Seçtiğin temaya göre öneriler değişir; her plan aynı yerleri tekrar etmez.</p>
            </article>
            <article className="hero-benefit-card">
              <span className="hero-benefit-kicker">Kolay kullanım</span>
              <strong>Harita, liste ve günlük plan bir arada</strong>
              <p>Rotayı hem haritada görürsün hem de gün gün sıralanmış şekilde kolayca takip edersin.</p>
            </article>
          </div>
        </div>

        <form className="planner-form" onSubmit={onSubmit}>
          <label className="field">
            <span>Ülke</span>
            <div className="autocomplete">
              <input
                value={countryInput}
                onChange={(e) => {
                  setCountryInput(e.target.value);
                  setIsCountryMenuOpen(true);
                }}
                onFocus={() => setIsCountryMenuOpen(true)}
                onBlur={() => {
                  setCountryInput(getCountryLabel(country));
                  window.setTimeout(() => setIsCountryMenuOpen(false), 120);
                }}
                onKeyDown={handleCountryKeyDown}
                placeholder="Ülke ara"
              />
              {isCountryMenuOpen && visibleCountryOptions.length > 0 && (
                <div className="autocomplete-menu">
                  {visibleCountryOptions.map((option, index) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`autocomplete-option ${highlightedCountryIndex === index ? "is-active" : ""}`}
                      onMouseDown={() => selectCountryOption(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </label>

          <label className="field">
            <span>Şehir</span>
            <div className="autocomplete">
              <input
                value={cityInput}
                onChange={(e) => {
                  setCityInput(e.target.value);
                  setIsCityMenuOpen(true);
                }}
                onFocus={() => setIsCityMenuOpen(true)}
                onBlur={() => {
                  setCityInput(getCityLabel(country, city));
                  window.setTimeout(() => setIsCityMenuOpen(false), 120);
                }}
                onKeyDown={handleCityKeyDown}
                placeholder={`${getCountryLabel(country)} için şehir ara`}
              />
              {isCityMenuOpen && visibleCityOptions.length > 0 && (
                <div className="autocomplete-menu">
                  {visibleCityOptions.map((option, index) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`autocomplete-option ${highlightedCityIndex === index ? "is-active" : ""}`}
                      onMouseDown={() => selectCityOption(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </label>

          <label className="field">
            <span>Bölge / Semt</span>
            <div className="autocomplete">
              <input
                value={districtInput}
                onChange={(e) => {
                  setDistrictInput(e.target.value);
                  setIsDistrictMenuOpen(true);
                }}
                onFocus={() => setIsDistrictMenuOpen(true)}
                onBlur={() => {
                  setDistrictInput(getDistrictLabel(city, district));
                  window.setTimeout(() => setIsDistrictMenuOpen(false), 120);
                }}
                onKeyDown={handleDistrictKeyDown}
                placeholder={`${getCityLabel(country, city)} için bölge ara`}
              />
              {isDistrictMenuOpen && visibleDistrictOptions.length > 0 && (
                <div className="autocomplete-menu">
                  {visibleDistrictOptions.map((option, index) => (
                    <button
                      key={option.value || "all-city"}
                      type="button"
                      className={`autocomplete-option ${highlightedDistrictIndex === index ? "is-active" : ""}`}
                      onMouseDown={() => selectDistrictOption(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </label>

          <label className="field">
            <span>Tarih</span>
            <input
              type="date"
              min={today}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Gün sayısı</span>
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {[1, 2, 3].map((value) => (
                <option key={value} value={value}>
                  {value} gün
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Plan temposu</span>
            <select value={intensity} onChange={(e) => setIntensity(e.target.value)}>
              {INTENSITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="interest-group">
            <legend>Ilgi alanlari</legend>
            <div className="interest-grid">
              {INTEREST_OPTIONS.map((option) => (
                <label className="interest-chip" key={option.value}>
                  <input
                    type="checkbox"
                    checked={selectedInterests.includes(option.value)}
                    onChange={() => toggleInterest(option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button className="submit-button" disabled={loading}>
            {loading ? "Plan olusturuluyor..." : "Plan olustur"}
          </button>
          <button type="button" className="secondary-button" onClick={handleSavePlan}>
            Geçerli planı kaydet
          </button>
          {saveMessage && <p className="save-text">{saveMessage}</p>}
          {err && <p className="error-text">{err}</p>}
        </form>
      </section>

      <section className="summary-bar">
        <div className="summary-card">
          <span className="summary-label">Seçilen konum</span>
          <strong>{displayLocation}</strong>
        </div>
        <div className="summary-card">
          <span className="summary-label">Plan süresi</span>
          <strong>{days} gün</strong>
        </div>
        <div className="summary-card">
          <span className="summary-label">Tempo</span>
          <strong>{selectedIntensityLabel}</strong>
        </div>
        <div className="summary-card">
          <span className="summary-label">Başlangıç tarihi</span>
          <strong>{startDate}</strong>
        </div>
        <div className="summary-card summary-card-wide">
          <span className="summary-label">Ilgi alanlari</span>
          <div className="selection-tags">
            {selectedInterestLabels.length ? (
              selectedInterestLabels.map((option) => (
                <span key={option.value} className="selection-tag">
                  {option.label}
                </span>
              ))
            ) : (
              <span className="selection-tag is-muted">Secim yok</span>
            )}
          </div>
        </div>
        <div className="summary-card summary-card-wide">
          <span className="summary-label">Hava durumu</span>
          <div className="selection-tags">
            {weather.length ? (
              weather.map((item) => (
                <span key={item.date} className="selection-tag weather-tag">
                  {item.label} {item.temp_min_c}° / {item.temp_max_c}°
                </span>
              ))
            ) : (
              <span className="selection-tag is-muted">Forecast hazir degil</span>
            )}
          </div>
        </div>
      </section>

      <section className="results-grid" ref={resultsRef}>
        <div className="map-card">
          <div className="section-head">
            <h2>Harita</h2>
            <p>
              {activeRouteOption
                ? `${activeRouteOption.route.length} durak planlandi`
                : "Rota oluşturulduğunda burada göreceksin"}
            </p>
          </div>
          {routeOptions.length > 1 && (
            <div className="route-switcher">
              {routeOptions.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`route-option-button ${activeRouteOption?.key === option.key ? "is-active" : ""}`}
                  onClick={() => setSelectedRouteKey(option.key)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
          {activeRouteOption?.metrics && (
            <div className="metrics-strip">
              <div className="metric-pill">
                <strong>{activeRouteOption.metrics.distance_km} km</strong>
                <span>Toplam rota</span>
              </div>
              <div className="metric-pill">
                <strong>{activeRouteOption.metrics.estimated_walk_minutes} dk</strong>
                <span>Tahmini yürüyüş</span>
              </div>
            </div>
          )}
          <MapView route={activeRouteOption?.route || []} highlightedPlace={hoveredPlace} />
        </div>

        <div className="list-card">
          <div className="section-head">
            <h2>Gezi Sirasi</h2>
            <p>
              {places.length
                ? `${places.length} uygun yer bulundu, ${activeRouteOption?.dayPlans.length || days} güne bölündü`
                : "Seçim yapıp plan oluştur"}
            </p>
          </div>

          {loading && <div className="info-banner">Yeni rota hesaplanıyor...</div>}
          {!loading && !err && activeRouteOption && (
            <div className="info-banner is-success">
              {activeRouteOption.label} gosteriliyor. Harita ve liste senkron calisiyor.
            </div>
          )}
          {!loading && !err && activeRouteOption && (
            <div className="info-banner">
              Duraklari surukleyip birakarak gezi sirasini degistirebilirsin.
            </div>
          )}

          {activeRouteOption?.dayPlans.length > 0 ? (
            <div className="day-plan-list">
              {activeRouteOption.dayPlans.map((dayPlan, dayIndex) => (
                <section
                  key={dayPlan.day}
                  className={`day-plan-card ${draggedStop ? "is-drop-ready" : ""}`}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => moveStopToDayEnd(dayIndex)}
                >
                  <div className="day-plan-head">
                    <h3>{dayPlan.day}. Gün</h3>
                    <p>{dayPlan.places.length} durak</p>
                  </div>
                  {dayPlan.weather && (
                    <div className="weather-inline">
                      <strong>{dayPlan.weather.label}</strong>
                      <span>
                        {dayPlan.weather.temp_min_c}° / {dayPlan.weather.temp_max_c}° · {dayPlan.weather.date}
                      </span>
                    </div>
                  )}
                  <div className="day-metrics">
                    <span>{dayPlan.metrics.distance_km} km</span>
                    <span>{dayPlan.metrics.estimated_walk_minutes} dk yürüyüş</span>
                  </div>
                  <ol className="route-list">
                    {dayPlan.places.map((p, i) => (
                      <li
                        key={`${dayPlan.day}-${p.name}-${i}`}
                        className={`route-item ${draggedStop?.dayIndex === dayIndex && draggedStop?.itemIndex === i ? "is-dragging" : ""}`}
                        draggable
                        onDragStart={() => handleDragStart(selectedRouteKey, dayIndex, i)}
                        onDragEnd={() => setDraggedStop(null)}
                        onDragOver={(e) => e.preventDefault()}
                        onMouseEnter={() => setHoveredPlace(p)}
                        onMouseLeave={() => setHoveredPlace(null)}
                        onFocus={() => setHoveredPlace(p)}
                        onBlur={() => setHoveredPlace(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          moveStop(dayIndex, i);
                        }}
                      >
                        <span className="route-index">{i + 1}</span>
                        <span className="drag-handle" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                          <span />
                          <span />
                          <span />
                        </span>
                        <div>
                          <strong>{getDisplayPlaceName(p)}</strong>
                          <CategoryPills kinds={p.kinds} hideLandmark={p.is_landmark} />
                          {p.is_landmark && <span className="landmark-pill">Öne çıkan yer</span>}
                          {p.score && <span className="quality-pill">Kalite skoru {p.score}</span>}
                          {shouldShowPlaceStory(p) && (
                            <details className="stop-details" onClick={(e) => e.stopPropagation()}>
                              <summary>Bu yer hakkında</summary>
                              <div className="stop-details-body">
                                {getPlaceStory(p) && <p>{getPlaceStory(p)}</p>}
                                <p>
                                  <strong>Önerilen süre:</strong> {formatVisitTime(p)} ayırabilirsin.
                                </p>
                              </div>
                            </details>
                          )}
                          {getReplacementCandidates(p, selectedRouteKey).length > 0 && (
                            <details className="stop-details" onClick={(e) => e.stopPropagation()}>
                              <summary>Alternatif mekanlarla değiştir</summary>
                              <div className="stop-details-body">
                                <div className="replacement-list">
                                  {getReplacementCandidates(p, selectedRouteKey).map((candidate) => (
                                    <button
                                      key={`${candidate.name}-${candidate.lat}-${candidate.lon}`}
                                      type="button"
                                      className="replacement-button"
                                      onClick={() =>
                                        handleReplacePlace(selectedRouteKey, dayIndex, i, candidate)
                                      }
                                    >
                                      <strong>{getDisplayPlaceName(candidate)}</strong>
                                      <span>
                                        {getPlaceCategoryLabels(candidate.kinds, 2).join(" · ") || "Benzer durak"}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </details>
                          )}
                        </div>
                        <button
                          type="button"
                          className={`favorite-button ${findFavorite(p) ? "is-active" : ""}`}
                          onClick={() => handleFavoriteToggle(p)}
                          aria-label={findFavorite(p) ? "Favoriden çıkar" : "Favoriye ekle"}
                          title={findFavorite(p) ? "Favoriden çıkar" : "Favoriye ekle"}
                        >
                          {findFavorite(p) ? "★" : "☆"}
                        </button>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          ) : (
            <div className="empty-state">Rota listesi henüz oluşmadı.</div>
          )}
        </div>
      </section>
        </>
      )}

      {activeSection === "saved" && (
      <section className="saved-card saved-card-narrow">
        <div className="section-head">
          <h2>Kayıtlı Planlar</h2>
          <p>{savedPlans.length ? `${savedPlans.length} plan kayıtlı` : "Henüz kayıtlı plan yok"}</p>
        </div>
        <div className="filter-row">
          <label className="field">
            <span>Planlarda ara</span>
            <input
              value={savedPlansQuery}
              onChange={(e) => setSavedPlansQuery(e.target.value)}
              placeholder="Baslik veya rota"
            />
          </label>
          <label className="field">
            <span>Şehre göre filtrele</span>
            <input
              value={savedPlansCityFilter}
              onChange={(e) => setSavedPlansCityFilter(e.target.value)}
              placeholder="Tum sehirler veya Paris"
            />
          </label>
          <label className="field">
            <span>Siralama</span>
            <select value={savedPlansSort} onChange={(e) => setSavedPlansSort(e.target.value)}>
              <option value="newest">En yeni</option>
              <option value="title">Başlığa göre</option>
              <option value="city">Şehre göre</option>
            </select>
          </label>
        </div>

        {savedPlans.length > 0 ? (
          <div className="saved-plan-list">
              {savedPlans.map((item) => (
                <article key={item.id} className="saved-plan-item">
                  <div>
                    <strong>{item.title}</strong>
                    <p>
                      {item.city} · {item.days} gün · {item.route_label}
                    </p>
                  </div>
                  <div className="saved-plan-actions">
                    <button type="button" className="small-button" onClick={() => openSavedPlanDetail(item.id)}>
                      Detay
                    </button>
                    <button
                      type="button"
                      className="small-button is-danger"
                      onClick={() => handleDeleteSavedPlan(item.id)}
                    >
                      Sil
                    </button>
                  </div>
                </article>
              ))}
          </div>
        ) : (
          <div className="empty-state">Kaydet butonuyla ilk plani ekleyebilirsin.</div>
        )}
      </section>
      )}

      {activeSection === "favorites" && (
      <section className="saved-card saved-card-narrow">
        <div className="section-head">
          <h2>Favoriler</h2>
          <p>{favorites.length ? `${favorites.length} mekan favorilendi` : "Henüz favori mekan yok"}</p>
        </div>
        <div className="filter-row">
          <label className="field">
            <span>Favorilerde ara</span>
            <input
              value={favoritesQuery}
              onChange={(e) => setFavoritesQuery(e.target.value)}
              placeholder="Mekan veya kategori"
            />
          </label>
          <label className="field">
            <span>Siralama</span>
            <select value={favoritesSort} onChange={(e) => setFavoritesSort(e.target.value)}>
              <option value="newest">En yeni</option>
              <option value="name">Ada göre</option>
            </select>
          </label>
        </div>

        {favorites.length > 0 ? (
          <div className="saved-plan-list">
              {favorites.map((item) => (
                <article key={item.id} className="saved-plan-item">
                  <div>
                    <strong>{getDisplayPlaceName(item)}</strong>
                    <CategoryPills kinds={item.kinds} />
                  </div>
                  <div className="saved-plan-actions">
                    <button
                      type="button"
                      className="small-button"
                      onClick={() => openFavoriteDetail(item)}
                    >
                      Detay
                    </button>
                    <button
                      type="button"
                      className="small-button is-danger"
                      onClick={() => handleFavoriteToggle(item)}
                    >
                      Kaldır
                    </button>
                  </div>
                </article>
              ))}
          </div>
        ) : (
          <div className="empty-state">Rota listesinden mekanları favorilere ekleyebilirsin.</div>
        )}
      </section>
      )}
    </main>
  );
}
