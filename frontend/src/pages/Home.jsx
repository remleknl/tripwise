import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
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
  loginWithGoogle,
  logout,
  refreshToken,
  register,
  savePlan,
  updateProfile,
} from "../api/client";
import AuthPage from "../components/AuthPage";
import FavoriteDetail from "./FavoriteDetail";
import Landing from "./Landing";
import MapView from "../components/MapView";
import SavedPlanDetail from "./SavedPlanDetail";
import SplitViewLayout from "../components/SplitViewLayout";
import {
  AIPlaceholderSidebar,
  FavoriteDetailSidebar,
  FavoritesSidebar,
  HotelsPlaceholderSidebar,
  PlaceDetailSidebar,
  PlannerSidebar,
  RouteSidebar,
  SavedPlanDetailSidebar,
  SavedPlansSidebar,
} from "../components/SplitViewPanels";
import TopBar from "../components/TopBar";
import { getCategoryAccent, getPlaceCategoryLabels } from "../utils/placeCategories";
import {
  estimateVisitMinutes,
  formatVisitTime,
  getPlaceStory,
  shouldShowPlaceStory,
} from "../utils/placeInsights";
import { getDisplayPlaceName } from "../utils/placeNames";
import {
  getCountryOptions,
  getCityOptions,
  getDistrictOptions,
  getCountryLabel,
  getCityLabel,
  getDistrictLabel,
} from "../data/locations";


function getTodayIso() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}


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

const ROUTE_PATHS = {
  routes: "/trip",
  ai: "/ai",
  hotels: "/hotels",
  favorites: "/favorites",
  saved: "/saved-plans",
};

const PROTECTED_PATHS = new Set([
  "/trip",
  "/app",
  "/saved-plans",
  "/favorites",
  "/ai",
  "/hotels",
]);

function normalizePath(pathname, isAuthenticated) {
  if (pathname === "/auth") return "/login";
  if (pathname === "/app") return "/trip";
  if (!pathname || pathname === "/") {
    return isAuthenticated ? "/trip" : "/";
  }
  return pathname;
}

function getSectionFromPath(pathname) {
  if (pathname === "/saved-plans") return "saved";
  if (pathname === "/favorites") return "favorites";
  if (pathname === "/ai") return "ai";
  if (pathname === "/hotels") return "hotels";
  return "routes";
}

export default function Home() {
  const { lang, t } = useLanguage();
  const today = getTodayIso();

  const INTEREST_OPTIONS = useMemo(() => [
    { value: "museums",     label: t("interests_museums") },
    { value: "historic",    label: t("interests_historic") },
    { value: "nature",      label: t("interests_nature") },
    { value: "parks",       label: t("interests_parks") },
    { value: "cafes",       label: t("interests_cafes") },
    { value: "restaurants", label: t("interests_restaurants") },
    { value: "shopping",    label: t("interests_shopping") },
    { value: "art",         label: t("interests_art") },
  ], [t]);

  const INTENSITY_OPTIONS = useMemo(() => [
    { value: "relaxed",  label: t("intensity_relaxed") },
    { value: "balanced", label: t("intensity_balanced") },
    { value: "packed",   label: t("intensity_packed") },
  ], [t]);
  const [authMode, setAuthMode] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authPasswordConfirm, setAuthPasswordConfirm] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [refreshTokenValue, setRefreshTokenValue] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [authMessage, setAuthMessage] = useState("");
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [profileName, setProfileName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [city, setCity] = useState("Istanbul");
  const [cityInput, setCityInput] = useState(getCityLabel("Turkey", "Istanbul", lang));
  const [district, setDistrict] = useState("");
  const [districtInput, setDistrictInput] = useState(getDistrictLabel("Istanbul", "", lang));
  const [country, setCountry] = useState("Turkey");
  const [countryInput, setCountryInput] = useState(getCountryLabel("Turkey", lang));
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
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname, false));
  const [sidebarMode, setSidebarMode] = useState("planner");
  const [showAlternativeRoutes, setShowAlternativeRoutes] = useState(false);
  const [customRouteOptions, setCustomRouteOptions] = useState({});
  const [draggedStop, setDraggedStop] = useState(null);
  const [hoveredPlace, setHoveredPlace] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);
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
  const countryOptions = getCountryOptions(lang);
  const filteredCountryOptions = countryInput
    ? countryOptions.filter((option) =>
        option.label.toLowerCase().includes(countryInput.toLowerCase())
      )
    : countryOptions;
  const cityOptions = getCityOptions(country, lang);
  const selectedCountryHasCityOptions = cityOptions.length > 0;
  const filteredCityOptions = cityInput
    ? cityOptions.filter((option) => option.label.toLowerCase().includes(cityInput.toLowerCase()))
    : cityOptions;
  const districtOptions = getDistrictOptions(city, lang);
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
    setDistrictInput(getDistrictLabel("", "", lang));
    setHighlightedCityIndex(0);
  }, [country]);

  useEffect(() => {
    setDistrict("");
    setDistrictInput(getDistrictLabel(city, "", lang));
    setHighlightedDistrictIndex(0);
  }, [city]);

  useEffect(() => {
    setCountryInput(getCountryLabel(country, lang));
    setCityInput(getCityLabel(country, city, lang));
    setDistrictInput(getDistrictLabel(city, district, lang));
  }, [lang]);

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

  const visibleCountryOptions = filteredCountryOptions.length ? filteredCountryOptions : countryOptions;
  const visibleCityOptions = filteredCityOptions.length ? filteredCityOptions : cityOptions;
  const visibleDistrictOptions = filteredDistrictOptions.length ? filteredDistrictOptions : districtOptions;

  const selectCountryOption = (nextCountry) => {
    setCountry(nextCountry);
    setCountryInput(getCountryLabel(nextCountry, lang));
    setIsCountryMenuOpen(false);
    setHighlightedCountryIndex(0);
  };

  const selectCityOption = (nextCity) => {
    setCity(nextCity);
    setCityInput(getCityLabel(country, nextCity, lang));
    setIsCityMenuOpen(false);
    setHighlightedCityIndex(0);
  };

  const selectDistrictOption = (nextDistrict) => {
    setDistrict(nextDistrict);
    setDistrictInput(getDistrictLabel(city, nextDistrict, lang));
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
        ui_language: lang,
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
      setShowAlternativeRoutes(Boolean((data.alternatives || []).length));
      setCustomRouteOptions({});
      setHoveredPlace(null);
      setSelectedPlace(null);
      setDetailSavedPlan(null);
      setDetailFavorite(null);
      setSidebarMode("route");
      setActiveSection("routes");
    } catch (e2) {
      setPlaces([]);
      setUnusedPlaces([]);
      setRoute([]);
      setDayPlans([]);
      setMetrics(null);
      setAlternatives([]);
      setWeather([]);
      setShowAlternativeRoutes(false);
      setCustomRouteOptions({});
      setHoveredPlace(null);
      setSelectedPlace(null);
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
    INTENSITY_OPTIONS.find((option) => option.value === intensity)?.label || t("intensity_balanced");
  const displayLocation = country
    ? `${district ? `${getDistrictLabel(city, district, lang)}, ` : ""}${getCityLabel(country, city, lang)}, ${getCountryLabel(country, lang)}`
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
    const currentLabels = getPlaceCategoryLabels(place.kinds, 4, lang);

    return pool
      .filter((candidate) => !activePlaces.some((activePlace) => placesMatch(activePlace, candidate)))
      .map((candidate) => {
        const candidateLabels = getPlaceCategoryLabels(candidate.kinds, 4, lang);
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
      setDistrictInput(getDistrictLabel("", "", lang));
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
      setShowAlternativeRoutes(Boolean((savedPlan.alternatives || []).length));
      setCustomRouteOptions({});
      setHoveredPlace(null);
      setSelectedPlace(null);
      setSaveMessage(`Yuklendi: ${saved.title}`);
      setActiveSection("routes");
      setSidebarMode("route");
      setActiveScreen("dashboard");
    } catch (openErr) {
      setSaveMessage(openErr.message || "Kayıtlı plan açılamadı");
    }
  };

  const handleDeleteSavedPlan = async (id) => {
    try {
      await deleteSavedPlan(id, authToken);
      if (detailSavedPlan?.id === id) {
        setDetailSavedPlan(null);
        setSidebarMode("saved-list");
      }
      setSaveMessage("Kayıtlı plan silindi.");
      await loadSavedPlans();
    } catch (deleteErr) {
      setSaveMessage(deleteErr.message || "Kayıtlı plan silinemedi");
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname, Boolean(window.localStorage.getItem("tripwise_auth_token"))));
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    loadSavedPlans();
    loadFavorites();
  }, [currentUser, authToken, savedPlansQuery, savedPlansCityFilter, savedPlansSort, favoritesQuery, favoritesSort]);

  useEffect(() => {
    const storedToken = window.localStorage.getItem("tripwise_auth_token");
    const storedRefreshToken = window.localStorage.getItem("tripwise_refresh_token");
    if (!storedToken && !storedRefreshToken) {
      setIsRestoringSession(false);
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
        setIsRestoringSession(false);
      })
      .catch(async () => {
        if (!storedRefreshToken) {
          window.localStorage.removeItem("tripwise_auth_token");
          setIsRestoringSession(false);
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
        } finally {
          setIsRestoringSession(false);
        }
      });
  }, []);

  const navigate = (nextPath, { replace = false } = {}) => {
    const normalized = normalizePath(nextPath, Boolean(currentUser));
    const current = window.location.pathname;
    if (replace) {
      window.history.replaceState({}, "", normalized);
    } else if (current !== normalized) {
      window.history.pushState({}, "", normalized);
    }
    setPathname(normalized);
  };

  useEffect(() => {
    if (isRestoringSession) {
      return;
    }

    const normalized = normalizePath(pathname, Boolean(currentUser));
    if (normalized !== pathname) {
      navigate(normalized, { replace: true });
      return;
    }

    if (!currentUser && PROTECTED_PATHS.has(normalized)) {
      navigate("/login", { replace: true });
      return;
    }

    if (currentUser && (normalized === "/login" || normalized === "/auth")) {
      navigate("/trip", { replace: true });
      return;
    }

    setActiveSection(getSectionFromPath(normalized));
  }, [pathname, currentUser, isRestoringSession]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthMessage("");

    if (authMode === "register" && authPassword !== authPasswordConfirm) {
      setAuthMessage("Şifreler eşleşmiyor.");
      return;
    }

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
      setAuthPasswordConfirm("");
      setAuthPassword("");
      navigate("/trip");
    } catch (authErr) {
      setAuthMessage(authErr.message || "Kimlik dogrulama hatasi");
    }
  };

  const handleGoogleLogin = async (tokenResponse) => {
    setAuthMessage("");
    try {
      const authResult = await loginWithGoogle(tokenResponse.access_token);
      setAuthToken(authResult.access_token);
      setRefreshTokenValue(authResult.refresh_token);
      setCurrentUser(authResult.user);
      setProfileName(authResult.user.name);
      window.localStorage.setItem("tripwise_auth_token", authResult.access_token);
      window.localStorage.setItem("tripwise_refresh_token", authResult.refresh_token);
      navigate("/trip");
    } catch (err) {
      setAuthMessage(err.message || t("errorDefault"));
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
    setDetailSavedPlan(null);
    setDetailFavorite(null);
    setSelectedPlace(null);
    setActiveScreen("dashboard");
    window.localStorage.removeItem("tripwise_auth_token");
    window.localStorage.removeItem("tripwise_refresh_token");
    setAuthMessage("Çıkış yapıldı.");
    navigate("/login");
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
        if (detailFavorite?.id === existing.id) {
          setDetailFavorite(null);
          setSidebarMode("favorites-list");
        }
        setSaveMessage(lang === "en"
          ? `${getDisplayPlaceName(place, lang)} removed from favorites.`
          : `${getDisplayPlaceName(place, lang)} favorilerden kaldırıldı.`);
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
        setSaveMessage(lang === "en"
          ? `${getDisplayPlaceName(place, lang)} added to favorites.`
          : `${getDisplayPlaceName(place, lang)} favorilere eklendi.`);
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
      setSidebarMode("saved-detail");
      setActiveScreen("dashboard");
    } catch (openErr) {
      setSaveMessage(openErr.message || "Plan detayi acilamadi");
    }
  };

  const openFavoriteDetail = (favorite) => {
    setDetailFavorite(favorite);
    setSidebarMode("favorite-detail");
    setActiveScreen("dashboard");
  };

  const handleSectionChange = (section) => {
    setActiveSection(section);
    setActiveScreen("dashboard");
    setSelectedPlace(null);
    setHoveredPlace(null);
    navigate(ROUTE_PATHS[section] || "/trip");
    if (section === "routes") setSidebarMode(routeOptions.length ? "route" : "planner");
    if (section === "saved") setSidebarMode("saved-list");
    if (section === "favorites") setSidebarMode("favorites-list");
    if (section === "ai") setSidebarMode("planner");
    if (section === "hotels") setSidebarMode("planner");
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

  useEffect(() => {
    if (!selectedPlace || !activeRouteOption?.route?.length) {
      return;
    }

    const stillExists = activeRouteOption.route.some((place) => placesMatch(place, selectedPlace));
    if (!stillExists) {
      setSelectedPlace(null);
      if (sidebarMode === "place-detail") {
        setSidebarMode("route");
      }
    }
  }, [activeRouteOption, selectedPlace, sidebarMode]);

  const topBar = (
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
      onGoogleLogin={handleGoogleLogin}
      onProfileUpdate={handleProfileUpdate}
      onPasswordChange={handlePasswordChange}
      onLogout={handleLogout}
      activeSection={activeSection}
      onSectionChange={handleSectionChange}
    />
  );

  if (currentUser && activeScreen === "saved-plan-detail" && detailSavedPlan) {
    return (
      <SavedPlanDetail
        topBar={topBar}
        plan={detailSavedPlan}
        onBack={() => setActiveScreen("dashboard")}
        onLoad={handleOpenSavedPlan}
        onDelete={handleDeleteSavedPlan}
      />
    );
  }

  if (currentUser && activeScreen === "favorite-detail" && detailFavorite) {
    return (
      <FavoriteDetail
        topBar={topBar}
        favorite={detailFavorite}
        onBack={() => setActiveScreen("dashboard")}
        onDelete={handleFavoriteToggle}
      />
    );
  }

  const plannerProps = {
    cityInput,
    countryInput,
    districtInput,
    startDate,
    days,
    intensity,
    selectedInterests,
  };

  const sidebarMenus = {
    isCountryMenuOpen,
    highlightedCountryIndex,
    isCityMenuOpen,
    highlightedCityIndex,
    isDistrictMenuOpen,
    highlightedDistrictIndex,
  };

  const sidebarOptions = {
    interestOptions: INTEREST_OPTIONS,
    intensityOptions: INTENSITY_OPTIONS,
    visibleCountryOptions,
    visibleCityOptions,
    visibleDistrictOptions,
    cityPlaceholder: t("citySearchFor")(getCountryLabel(country, lang) || t("country")),
    districtPlaceholder: t("districtSearchFor")(getCityLabel(country, city, lang) || cityInput),
  };

  const sidebarHandlers = {
    toggleInterest,
    selectCountryOption,
    selectCityOption,
    selectDistrictOption,
    handleCountryKeyDown,
    handleCityKeyDown,
    handleDistrictKeyDown,
    openCountryMenu: () => setIsCountryMenuOpen(true),
    openCityMenu: () => setIsCityMenuOpen(true),
    openDistrictMenu: () => setIsDistrictMenuOpen(true),
    closeCountryMenu: () => {
      setCountryInput(getCountryLabel(country, lang));
      window.setTimeout(() => setIsCountryMenuOpen(false), 120);
    },
    closeCityMenu: () => {
      setCityInput(getCityLabel(country, city, lang));
      window.setTimeout(() => setIsCityMenuOpen(false), 120);
    },
    closeDistrictMenu: () => {
      setDistrictInput(getDistrictLabel(city, district, lang));
      window.setTimeout(() => setIsDistrictMenuOpen(false), 120);
    },
    setCountryInput: (value) => {
      setCountryInput(value);
      setIsCountryMenuOpen(true);
    },
    setCityInput: (value) => {
      setCityInput(value);
      setIsCityMenuOpen(true);
    },
    setDistrictInput: (value) => {
      setDistrictInput(value);
      setIsDistrictMenuOpen(true);
    },
    setStartDate,
    setDays,
    setIntensity,
  };

  const sidebarSummary = {
    hasRoute: routeOptions.length > 0,
    displayLocation,
    selectedInterestLabels,
    selectedIntensityLabel,
    weather,
  };

  let sidebarContent = null;
  if (activeSection === "routes") {
    if (sidebarMode === "route" || sidebarMode === "place-detail") {
      sidebarContent =
        sidebarMode === "place-detail" ? (
          <PlaceDetailSidebar
            place={selectedPlace}
            isFavorite={Boolean(selectedPlace && findFavorite(selectedPlace))}
            onBack={() => setSidebarMode("route")}
            onFavoriteToggle={handleFavoriteToggle}
          />
        ) : (
          <RouteSidebar
            activeRouteOption={activeRouteOption}
            routeOptions={routeOptions}
            selectedRouteKey={selectedRouteKey}
            showAlternativeRoutes={showAlternativeRoutes}
            loading={loading}
            err={err}
            draggedStop={draggedStop}
            hoveredPlace={hoveredPlace}
            isHoveredPlace={(place) => Boolean(hoveredPlace && placesMatch(hoveredPlace, place))}
            favoriteLookup={findFavorite}
            getReplacementCandidates={(place) => getReplacementCandidates(place, selectedRouteKey)}
            onBackToPlanner={() => setSidebarMode("planner")}
            onSelectRoute={setSelectedRouteKey}
            onToggleAlternatives={() => setShowAlternativeRoutes((current) => !current)}
            onSavePlan={handleSavePlan}
            onSelectPlace={(place) => {
              setSelectedPlace(place);
              setHoveredPlace(place);
              setSidebarMode("place-detail");
            }}
            onHoverPlace={setHoveredPlace}
            onClearHover={() => setHoveredPlace(null)}
            onDragStart={(dayIndex, itemIndex) => handleDragStart(selectedRouteKey, dayIndex, itemIndex)}
            onDragEnd={() => setDraggedStop(null)}
            onMoveStop={moveStop}
            onMoveStopToDayEnd={moveStopToDayEnd}
            onReplacePlace={(dayIndex, itemIndex, candidate) =>
              handleReplacePlace(selectedRouteKey, dayIndex, itemIndex, candidate)
            }
            onFavoriteToggle={handleFavoriteToggle}
          />
        );
    } else {
      sidebarContent = (
        <PlannerSidebar
          today={today}
          loading={loading}
          saveMessage={saveMessage}
          err={err}
          planner={plannerProps}
          summary={sidebarSummary}
          options={sidebarOptions}
          menus={sidebarMenus}
          handlers={sidebarHandlers}
          onSubmit={onSubmit}
          onSavePlan={handleSavePlan}
          onShowRoute={() => setSidebarMode("route")}
        />
      );
    }
  }

  if (activeSection === "saved") {
    sidebarContent =
      sidebarMode === "saved-detail" && detailSavedPlan ? (
        <SavedPlanDetailSidebar
          plan={detailSavedPlan}
          onBack={() => setSidebarMode("saved-list")}
          onLoad={handleOpenSavedPlan}
          onDelete={handleDeleteSavedPlan}
        />
      ) : (
        <SavedPlansSidebar
          savedPlans={savedPlans}
          query={savedPlansQuery}
          cityFilter={savedPlansCityFilter}
          sort={savedPlansSort}
          onQueryChange={setSavedPlansQuery}
          onCityFilterChange={setSavedPlansCityFilter}
          onSortChange={setSavedPlansSort}
          onOpenDetail={openSavedPlanDetail}
          onDelete={handleDeleteSavedPlan}
        />
      );
  }

  if (activeSection === "favorites") {
    sidebarContent =
      sidebarMode === "favorite-detail" && detailFavorite ? (
        <FavoriteDetailSidebar
          favorite={detailFavorite}
          onBack={() => setSidebarMode("favorites-list")}
          onDelete={handleFavoriteToggle}
        />
      ) : (
        <FavoritesSidebar
          favorites={favorites}
          query={favoritesQuery}
          sort={favoritesSort}
          onQueryChange={setFavoritesQuery}
          onSortChange={setFavoritesSort}
          onOpenDetail={openFavoriteDetail}
          onDelete={handleFavoriteToggle}
        />
      );
  }

  if (activeSection === "ai") {
    sidebarContent = <AIPlaceholderSidebar />;
  }

  if (activeSection === "hotels") {
    sidebarContent = <HotelsPlaceholderSidebar />;
  }

  let mapRoute = activeRouteOption?.route || [];
  let mapHighlightedPlace = hoveredPlace;

  if (activeSection === "routes" && sidebarMode === "place-detail") {
    mapHighlightedPlace = selectedPlace;
  }
  if (activeSection === "saved" && sidebarMode === "saved-detail" && detailSavedPlan) {
    mapRoute = detailSavedPlan.plan?.route || [];
    mapHighlightedPlace = null;
  }
  if (activeSection === "favorites" && sidebarMode === "favorite-detail" && detailFavorite) {
    mapRoute = [detailFavorite];
    mapHighlightedPlace = detailFavorite;
  }

  if (isRestoringSession) {
    return (
      <main className="auth-page auth-page-loading">
        <div className="auth-loading-card">
          <strong>TripWise yükleniyor</strong>
          <span>Oturum bilgilerin kontrol ediliyor...</span>
        </div>
      </main>
    );
  }

  if (!currentUser) {
    if (pathname === "/") {
      return (
        <Landing
          onGetStarted={() => {
            setAuthMode("register");
            setAuthMessage("");
            navigate("/login");
          }}
          onSignIn={() => {
            setAuthMode("login");
            setAuthMessage("");
            navigate("/login");
          }}
        />
      );
    }

    return (
      <AuthPage
        authMode={authMode}
        setAuthMode={setAuthMode}
        authName={authName}
        setAuthName={setAuthName}
        authEmail={authEmail}
        setAuthEmail={setAuthEmail}
        authPassword={authPassword}
        setAuthPassword={setAuthPassword}
        authPasswordConfirm={authPasswordConfirm}
        setAuthPasswordConfirm={setAuthPasswordConfirm}
        authMessage={authMessage}
        onSubmit={handleAuthSubmit}
        onGoogleLogin={handleGoogleLogin}
      />
    );
  }

  const sidebarNav = (
    <nav className="sidebar-nav">
      {[
        { key: "routes", label: "Rotalar" },
        { key: "saved", label: "Kayıtlı" },
        { key: "favorites", label: "Favoriler" },
        { key: "ai", label: "AI" },
        { key: "hotels", label: "Oteller" },
      ].map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className={`sidebar-nav-item ${activeSection === key ? "is-active" : ""}`}
          onClick={() => handleSectionChange(key)}
        >
          {label}
        </button>
      ))}
    </nav>
  );

  return (
    <main className="page-shell page-shell-split">
      {topBar}
      <SplitViewLayout
        nav={sidebarNav}
        sidebar={sidebarContent}
        map={
          <div className="map-background-stage">
            <MapView route={mapRoute} highlightedPlace={mapHighlightedPlace} fullHeight className="split-map" />
          </div>
        }
      />
    </main>
  );
}
