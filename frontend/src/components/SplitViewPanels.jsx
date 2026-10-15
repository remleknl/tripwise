import { useLanguage } from "../i18n/LanguageContext";
import { getCategoryAccent, getPlaceCategoryLabels } from "../utils/placeCategories";
import { formatVisitTime, getPlaceStory, shouldShowPlaceStory } from "../utils/placeInsights";
import { getDisplayPlaceName } from "../utils/placeNames";
import EmptyState from "./EmptyState";

function SidebarSection({ title, subtitle, actions, children }) {
  return (
    <section className="sidebar-section">
      {(title || subtitle || actions) && (
        <div className="sidebar-section-head">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {actions && <div className="sidebar-section-actions">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

function WeatherCard({ weather }) {
  const { t } = useLanguage();
  return (
    <div className="weather-card">
      <div className="weather-card-head">
        <strong>{t("weather")}</strong>
        <span>
          {weather.length
            ? `${weather.length}${t("forecastDays")}`
            : t("awaitingForecast")}
        </span>
      </div>
      {weather.length ? (
        <div className="weather-card-grid">
          {weather.map((item) => (
            <article key={item.date} className="weather-mini-card">
              <span className="weather-mini-date">{item.date}</span>
              <strong>{item.label}</strong>
              <span>
                {item.temp_min_c}° / {item.temp_max_c}°
              </span>
            </article>
          ))}
        </div>
      ) : (
        <div className="weather-card-empty">{t("forecastEmpty")}</div>
      )}
    </div>
  );
}

function RouteSummary({ metrics, routeCount, dayCount, routeLabel }) {
  const { t } = useLanguage();
  if (!metrics) return null;

  return (
    <div className="route-summary-grid">
      <article className="route-summary-card route-summary-card-primary">
        <span className="route-summary-label">{t("activeRoute")}</span>
        <strong>{routeLabel}</strong>
        <p>{t("stopsAndDays")(routeCount, dayCount)}</p>
      </article>
      <article className="route-summary-card">
        <span className="route-summary-label">{t("totalDistance")}</span>
        <strong>{metrics.distance_km} km</strong>
        <p>{t("walkingEstimate")}</p>
      </article>
      <article className="route-summary-card">
        <span className="route-summary-label">{t("walking")}</span>
        <strong>{metrics.estimated_walk_minutes} {t("minUnit")}</strong>
        <p>{t("cityTransfer")}</p>
      </article>
      <article className="route-summary-card">
        <span className="route-summary-label">{t("totalTime")}</span>
        <strong>{metrics.estimated_total_minutes} {t("minUnit")}</strong>
        <p>{t("visitIncluded")}</p>
      </article>
    </div>
  );
}

function CategoryPills({ kinds, hideLandmark = false }) {
  const { t, lang } = useLanguage();
  const labels = getPlaceCategoryLabels(kinds, 3, lang).filter(
    (label) => !(hideLandmark && label === t("featured"))
  );
  const accent = getCategoryAccent(kinds, lang);

  if (!labels.length) {
    return <p className="category-fallback">{t("noCategoryInfo")}</p>;
  }

  return (
    <div className="category-pill-row">
      {labels.map((label) => (
        <span
          key={label}
          className={`category-pill category-pill-${accent.tone}`}
          style={{
            "--pill-bg": accent.colors.soft,
            "--pill-border": accent.colors.border,
            "--pill-text": accent.colors.text,
          }}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

export function PlannerSidebar({
  today,
  loading,
  saveMessage,
  err,
  planner,
  summary,
  options,
  menus,
  handlers,
  onSubmit,
  onSavePlan,
  onShowRoute,
}) {
  const { t } = useLanguage();

  return (
    <div className="sidebar-stack">
      <SidebarSection
        title={t("plannerTitle")}
        subtitle={t("plannerSub")}
        actions={
          summary.hasRoute ? (
            <button type="button" className="small-button" onClick={onShowRoute}>
              {t("openCurrentRoute")}
            </button>
          ) : null
        }
      >
        <form className="planner-form planner-form-compact" onSubmit={onSubmit}>
          <label className="field">
            <span>{t("country")}</span>
            <div className="autocomplete">
              <input
                value={planner.countryInput}
                onChange={(e) => handlers.setCountryInput(e.target.value)}
                onFocus={handlers.openCountryMenu}
                onBlur={handlers.closeCountryMenu}
                onKeyDown={handlers.handleCountryKeyDown}
                placeholder={t("searchCountry")}
              />
              {menus.isCountryMenuOpen && options.visibleCountryOptions.length > 0 && (
                <div className="autocomplete-menu">
                  {options.visibleCountryOptions.map((option, index) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`autocomplete-option ${menus.highlightedCountryIndex === index ? "is-active" : ""}`}
                      onMouseDown={() => handlers.selectCountryOption(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </label>

          <label className="field">
            <span>{t("city")}</span>
            <div className="autocomplete">
              <input
                value={planner.cityInput}
                onChange={(e) => handlers.setCityInput(e.target.value)}
                onFocus={handlers.openCityMenu}
                onBlur={handlers.closeCityMenu}
                onKeyDown={handlers.handleCityKeyDown}
                placeholder={options.cityPlaceholder}
              />
              {menus.isCityMenuOpen && options.visibleCityOptions.length > 0 && (
                <div className="autocomplete-menu">
                  {options.visibleCityOptions.map((option, index) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`autocomplete-option ${menus.highlightedCityIndex === index ? "is-active" : ""}`}
                      onMouseDown={() => handlers.selectCityOption(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </label>

          <label className="field">
            <span>{t("district")}</span>
            <div className="autocomplete">
              <input
                value={planner.districtInput}
                onChange={(e) => handlers.setDistrictInput(e.target.value)}
                onFocus={handlers.openDistrictMenu}
                onBlur={handlers.closeDistrictMenu}
                onKeyDown={handlers.handleDistrictKeyDown}
                placeholder={options.districtPlaceholder}
              />
              {menus.isDistrictMenuOpen && options.visibleDistrictOptions.length > 0 && (
                <div className="autocomplete-menu">
                  {options.visibleDistrictOptions.map((option, index) => (
                    <button
                      key={option.value || "all-city"}
                      type="button"
                      className={`autocomplete-option ${menus.highlightedDistrictIndex === index ? "is-active" : ""}`}
                      onMouseDown={() => handlers.selectDistrictOption(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </label>

          <label className="field">
            <span>{t("date")}</span>
            <input type="date" min={today} value={planner.startDate} onChange={(e) => handlers.setStartDate(e.target.value)} />
          </label>

          <label className="field">
            <span>{t("daysCount")}</span>
            <select value={planner.days} onChange={(e) => handlers.setDays(Number(e.target.value))}>
              {[1, 2, 3].map((value) => (
                <option key={value} value={value}>
                  {value} {t("daysUnit")}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>{t("pace")}</span>
            <select value={planner.intensity} onChange={(e) => handlers.setIntensity(e.target.value)}>
              {options.intensityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="interest-group">
            <legend>{t("interests")}</legend>
            <div className="interest-grid">
              {options.interestOptions.map((option) => (
                <label className="interest-chip" key={option.value}>
                  <input
                    type="checkbox"
                    checked={planner.selectedInterests.includes(option.value)}
                    onChange={() => handlers.toggleInterest(option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="sidebar-button-row">
            <button className="submit-button" disabled={loading}>
              {loading ? t("creatingPlan") : t("createPlan")}
            </button>
            <button type="button" className="secondary-button" onClick={onSavePlan}>
              {t("saveCurrentPlan")}
            </button>
          </div>
          {saveMessage && <p className="save-text">{saveMessage}</p>}
          {err && <p className="error-text">{err}</p>}
        </form>
      </SidebarSection>

      <SidebarSection title={t("planSummary")} subtitle={summary.displayLocation}>
        <div className="sidebar-summary-grid">
          <div className="summary-card">
            <span className="summary-label">{t("duration")}</span>
            <strong>{planner.days} {t("daysUnit")}</strong>
          </div>
          <div className="summary-card">
            <span className="summary-label">{t("tempo")}</span>
            <strong>{summary.selectedIntensityLabel}</strong>
          </div>
          <div className="summary-card summary-card-wide">
            <span className="summary-label">{t("interests")}</span>
            <div className="selection-tags">
              {summary.selectedInterestLabels.length ? (
                summary.selectedInterestLabels.map((option) => (
                  <span key={option.value} className="selection-tag">
                    {option.label}
                  </span>
                ))
              ) : (
                <span className="selection-tag is-muted">{t("noSelection")}</span>
              )}
            </div>
          </div>
        </div>
        <WeatherCard weather={summary.weather} />
      </SidebarSection>
    </div>
  );
}

export function RouteSidebar({
  activeRouteOption,
  routeOptions,
  selectedRouteKey,
  loading,
  err,
  draggedStop,
  hoveredPlace,
  isHoveredPlace,
  favoriteLookup,
  getReplacementCandidates,
  onBackToPlanner,
  onSelectRoute,
  onSavePlan,
  onSelectPlace,
  onHoverPlace,
  onClearHover,
  onDragStart,
  onDragEnd,
  onMoveStop,
  onMoveStopToDayEnd,
  onReplacePlace,
  onFavoriteToggle,
}) {
  const { t, lang } = useLanguage();

  return (
    <div className="sidebar-stack">
      <div className="route-sidebar-header">
        <div className="route-sidebar-title-row">
          <div>
            <h2 className="route-sidebar-title">
              {activeRouteOption ? activeRouteOption.label : t("route")}
            </h2>
            <p className="route-sidebar-sub">
              {activeRouteOption
                ? `${t("stopCount")(activeRouteOption.route.length)} · ${activeRouteOption.dayPlans?.length || 1} ${t("daysUnit")}`
                : t("planPending")}
            </p>
          </div>
          <div className="route-sidebar-actions">
            <button type="button" className="small-button" onClick={onBackToPlanner}>
              {t("editBtn")}
            </button>
            <button type="button" className="route-save-btn" onClick={onSavePlan}>
              {t("saveBtn")}
            </button>
          </div>
        </div>

        {routeOptions.length > 1 && (
          <div className="route-tabs">
            {routeOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`route-tab-btn ${selectedRouteKey === option.key ? "is-active" : ""}`}
                onClick={() => onSelectRoute(option.key)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        {activeRouteOption?.metrics && (
          <div className="route-metrics-row">
            <div className="route-metric">
              <strong>{activeRouteOption.metrics.distance_km} km</strong>
              <span>{t("totalDistanceMetric")}</span>
            </div>
            <div className="route-metric">
              <strong>{activeRouteOption.metrics.estimated_walk_minutes} {t("minUnit")}</strong>
              <span>{t("walkMetric")}</span>
            </div>
            <div className="route-metric">
              <strong>{activeRouteOption.metrics.estimated_total_minutes} {t("minUnit")}</strong>
              <span>{t("totalTimeMetric")}</span>
            </div>
          </div>
        )}
      </div>

      {loading && <div className="route-loading">{t("calculating")}</div>}
      {err && <p className="error-text">{err}</p>}

      {activeRouteOption?.dayPlans.length > 0 ? (
        <div className="day-plan-list">
          {activeRouteOption.dayPlans.map((dayPlan, dayIndex) => (
            <section
              key={dayPlan.day}
              className={`day-plan-card ${draggedStop ? "is-drop-ready" : ""}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onMoveStopToDayEnd(dayIndex)}
            >
              <div className="day-plan-head">
                <div className="day-plan-head-left">
                  <span className="day-badge">{t("dayLabel")(dayPlan.day)}</span>
                  {dayPlan.weather && (
                    <span className="day-weather-chip">
                      {dayPlan.weather.label} · {dayPlan.weather.temp_min_c}°/{dayPlan.weather.temp_max_c}°
                    </span>
                  )}
                </div>
                <span className="day-stat">{t("distanceStops")(dayPlan.metrics.distance_km, dayPlan.places.length)}</span>
              </div>

              <ol className="route-list">
                {dayPlan.places.map((place, index) => {
                  const isFavorite = favoriteLookup(place);
                  const isHovered = isHoveredPlace(place);

                  return (
                    <li
                      key={`${dayPlan.day}-${place.name}-${index}`}
                      className={`route-item ${draggedStop?.dayIndex === dayIndex && draggedStop?.itemIndex === index ? "is-dragging" : ""} ${isHovered ? "is-highlighted" : ""}`}
                      draggable
                      onClick={() => onSelectPlace(place)}
                      onDragStart={() => onDragStart(dayIndex, index)}
                      onDragEnd={onDragEnd}
                      onDragOver={(e) => e.preventDefault()}
                      onMouseEnter={() => onHoverPlace(place)}
                      onMouseLeave={onClearHover}
                      onFocus={() => onHoverPlace(place)}
                      onBlur={onClearHover}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onMoveStop(dayIndex, index);
                      }}
                    >
                      <span className="route-index">{index + 1}</span>
                      <span className="drag-handle" aria-hidden="true">
                        <span /><span /><span /><span /><span /><span />
                      </span>
                      <div className="route-item-body">
                        <strong className="route-item-name">{getDisplayPlaceName(place, lang)}</strong>
                        <CategoryPills kinds={place.kinds} hideLandmark={place.is_landmark} />
                        {place.is_landmark && <span className="landmark-pill">{t("featured")}</span>}
                        {shouldShowPlaceStory(place) && (
                          <details className="stop-details" onClick={(e) => e.stopPropagation()}>
                            <summary>{t("aboutPlace")}</summary>
                            <div className="stop-details-body">
                              {getPlaceStory(place, lang) && <p>{getPlaceStory(place, lang)}</p>}
                              <p><strong>{t("suggestedTime")}</strong> {formatVisitTime(place, lang)}</p>
                            </div>
                          </details>
                        )}
                        {getReplacementCandidates(place).length > 0 && (
                          <details className="stop-details" onClick={(e) => e.stopPropagation()}>
                            <summary>{t("replaceWithAlts")}</summary>
                            <div className="stop-details-body">
                              <div className="replacement-list">
                                {getReplacementCandidates(place).map((candidate) => (
                                  <button
                                    key={`${candidate.name}-${candidate.lat}-${candidate.lon}`}
                                    type="button"
                                    className="replacement-button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onReplacePlace(dayIndex, index, candidate);
                                    }}
                                  >
                                    <strong>{getDisplayPlaceName(candidate, lang)}</strong>
                                    <span>{getPlaceCategoryLabels(candidate.kinds, 2, lang).join(" · ") || t("similarStop")}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </details>
                        )}
                      </div>
                      <button
                        type="button"
                        className={`favorite-button ${isFavorite ? "is-active" : ""}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onFavoriteToggle(place);
                        }}
                        aria-label={isFavorite ? t("removeFavorite") : t("addFavorite")}
                        title={isFavorite ? t("removeFavorite") : t("addFavorite")}
                      >
                        {isFavorite ? "★" : "☆"}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      ) : (
        !loading && (
          <EmptyState
            icon="route"
            title={t("routeNotCreated")}
            description={t("routeNotCreatedSub")}
          />
        )
      )}
    </div>
  );
}

export function PlaceDetailSidebar({ place, isFavorite, onBack, onFavoriteToggle }) {
  const { t, lang } = useLanguage();

  if (!place) {
    return (
      <SidebarSection title={t("placeDetail")} subtitle={t("selectStopToSee")}>
        <EmptyState icon="place" title={t("noPlaceSelected")} description={t("clickToView")} />
      </SidebarSection>
    );
  }

  return (
    <div className="sidebar-stack">
      <SidebarSection
        title={getDisplayPlaceName(place, lang)}
        subtitle={t("selectedOnMap")}
        actions={
          <div className="sidebar-button-row sidebar-button-row-inline">
            <button type="button" className="small-button" onClick={onBack}>
              {t("backToRoute")}
            </button>
            <button
              type="button"
              className={`small-button ${isFavorite ? "is-danger" : ""}`}
              onClick={() => onFavoriteToggle(place)}
            >
              {isFavorite ? t("removeFavorite") : t("addFavorite")}
            </button>
          </div>
        }
      >
        <div className="detail-panel-body">
          <CategoryPills kinds={place.kinds} hideLandmark={place.is_landmark} />
          {place.is_landmark && <span className="landmark-pill">{t("featured")}</span>}
          {place.score && <span className="quality-pill">{t("qualityScore")} {place.score}</span>}
          {getPlaceStory(place, lang) && <p>{getPlaceStory(place, lang)}</p>}
          <div className="detail-stat-list">
            <div className="metric-pill">
              <strong>{formatVisitTime(place, lang)}</strong>
              <span>{t("suggestedVisitTime")}</span>
            </div>
            <div className="metric-pill">
              <strong>{Number(place.lat).toFixed(4)}, {Number(place.lon).toFixed(4)}</strong>
              <span>{t("coordinates")}</span>
            </div>
          </div>
        </div>
      </SidebarSection>
    </div>
  );
}

export function SavedPlansSidebar({
  savedPlans,
  query,
  cityFilter,
  sort,
  onQueryChange,
  onCityFilterChange,
  onSortChange,
  onOpenDetail,
  onDelete,
}) {
  const { t } = useLanguage();

  return (
    <div className="sidebar-stack">
      <SidebarSection
        title={t("savedPlans")}
        subtitle={savedPlans.length ? t("savedPlansCount")(savedPlans.length) : t("noSavedPlans")}
      >
        <div className="collection-hero">
          <div>
            <strong>{t("planLibrary")}</strong>
            <p>{t("planLibrarySub")}</p>
          </div>
          <div className="collection-hero-stats">
            <span>{savedPlans.length}</span>
            <small>{t("plansUnit")}</small>
          </div>
        </div>
        <div className="filter-row filter-row-single-column">
          <label className="field">
            <span>{t("searchPlans")}</span>
            <input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder={t("titleOrRoute")} />
          </label>
          <label className="field">
            <span>{t("filterByCity")}</span>
            <input value={cityFilter} onChange={(e) => onCityFilterChange(e.target.value)} placeholder="Paris / İstanbul" />
          </label>
          <label className="field">
            <span>{t("sortLabel")}</span>
            <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
              <option value="newest">{t("sortNewest")}</option>
              <option value="title">{t("sortByTitle")}</option>
              <option value="city">{t("sortByCity")}</option>
            </select>
          </label>
        </div>

        {savedPlans.length > 0 ? (
          <div className="saved-plan-list">
            {savedPlans.map((item) => (
              <article key={item.id} className="saved-plan-item saved-plan-item-rich">
                <button type="button" className="saved-plan-content" onClick={() => onOpenDetail(item.id)}>
                  <div className="saved-plan-headline">
                    <strong>{item.title}</strong>
                    <span className="saved-plan-badge">{item.route_label}</span>
                  </div>
                  <p>
                    {item.city} · {item.days} {t("daysUnit")} · {item.route_label}
                  </p>
                  <div className="saved-plan-meta">
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                </button>
                <div className="saved-plan-actions">
                  <button type="button" className="small-button" onClick={() => onOpenDetail(item.id)}>
                    {t("detailBtn")}
                  </button>
                  <button type="button" className="small-button is-danger" onClick={() => onDelete(item.id)}>
                    {t("deleteBtn")}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon="plan" title={t("noSavedPlans")} description={t("noSavedPlansSub")} />
        )}
      </SidebarSection>
    </div>
  );
}

export function SavedPlanDetailSidebar({ plan, onBack, onLoad, onDelete }) {
  const { t, lang } = useLanguage();
  const detail = plan?.plan;
  const route = detail?.route || [];
  const metrics = detail?.metrics;

  if (!plan) return null;

  return (
    <div className="sidebar-stack">
      <SidebarSection
        title={plan.title}
        subtitle={`${plan.city} · ${plan.days} ${t("daysUnit")} · ${plan.route_label}`}
        actions={
          <div className="sidebar-button-row sidebar-button-row-inline">
            <button type="button" className="small-button" onClick={onBack}>
              {t("backToList")}
            </button>
            <button type="button" className="secondary-button" onClick={() => onLoad(plan.id)}>
              {t("loadPlan")}
            </button>
            <button type="button" className="small-button is-danger" onClick={() => onDelete(plan.id)}>
              {t("deleteBtn")}
            </button>
          </div>
        }
      >
        <div className="selection-tags">
          {plan.interests.map((interest) => (
            <span key={interest} className="selection-tag">
              {interest}
            </span>
          ))}
        </div>
        {metrics && (
          <div className="metrics-strip metrics-strip-compact">
            <div className="metric-pill">
              <strong>{metrics.distance_km} km</strong>
              <span>{t("totalDistance")}</span>
            </div>
            <div className="metric-pill">
              <strong>{metrics.estimated_walk_minutes} {t("minUnit")}</strong>
              <span>{t("walking")}</span>
            </div>
            <div className="metric-pill">
              <strong>{route.length}</strong>
              <span>{t("stopsUnit")}</span>
            </div>
          </div>
        )}
        {detail?.day_plans?.length ? (
          <div className="day-plan-list">
            {detail.day_plans.map((dayPlan) => (
              <section key={dayPlan.day} className="day-plan-card">
                <div className="day-plan-head">
                  <h3>{t("dayLabel")(dayPlan.day)}</h3>
                  <p>{dayPlan.places.length} {t("stopsUnit").toLowerCase()}</p>
                </div>
                {dayPlan.weather && (
                  <div className="weather-inline">
                    <strong>{dayPlan.weather.label}</strong>
                    <span>
                      {dayPlan.weather.temp_min_c}° / {dayPlan.weather.temp_max_c}° · {dayPlan.weather.date}
                    </span>
                  </div>
                )}
                <ol className="route-list">
                  {dayPlan.places.map((place, index) => (
                    <li key={`${dayPlan.day}-${place.name}-${index}`} className="route-item route-item-static">
                      <span className="route-index">{index + 1}</span>
                      <div>
                        <strong>{getDisplayPlaceName(place, lang)}</strong>
                        <CategoryPills kinds={place.kinds} hideLandmark={place.is_landmark} />
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        ) : (
          <EmptyState icon="plan" title={t("detailNotFound")} description={t("noRouteData")} />
        )}
      </SidebarSection>
    </div>
  );
}

export function FavoritesSidebar({ favorites, query, sort, onQueryChange, onSortChange, onOpenDetail, onDelete }) {
  const { t, lang } = useLanguage();

  return (
    <div className="sidebar-stack">
      <SidebarSection
        title={t("favorites")}
        subtitle={favorites.length ? t("favoritesCount")(favorites.length) : t("noFavorites")}
      >
        <div className="collection-hero">
          <div>
            <strong>{t("myShortlist")}</strong>
            <p>{t("shortlistSub")}</p>
          </div>
          <div className="collection-hero-stats">
            <span>{favorites.length}</span>
            <small>{t("favoritesUnit")}</small>
          </div>
        </div>
        <div className="filter-row filter-row-single-column">
          <label className="field">
            <span>{t("searchFavorites")}</span>
            <input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder={t("placeOrCategory")} />
          </label>
          <label className="field">
            <span>{t("sortLabel")}</span>
            <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
              <option value="newest">{t("sortNewest")}</option>
              <option value="name">{t("sortByName")}</option>
            </select>
          </label>
        </div>
        {favorites.length > 0 ? (
          <div className="saved-plan-list">
            {favorites.map((item) => (
              <article key={item.id} className="saved-plan-item saved-plan-item-rich">
                <button type="button" className="saved-plan-content" onClick={() => onOpenDetail(item)}>
                  <div className="saved-plan-headline">
                    <strong>{getDisplayPlaceName(item, lang)}</strong>
                    <span className="saved-plan-badge">{t("favoriteBadge")}</span>
                  </div>
                  <CategoryPills kinds={item.kinds} />
                  <div className="saved-plan-meta">
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                </button>
                <div className="saved-plan-actions">
                  <button type="button" className="small-button" onClick={() => onOpenDetail(item)}>
                    {t("detailBtn")}
                  </button>
                  <button type="button" className="small-button is-danger" onClick={() => onDelete(item)}>
                    {t("removeBtn")}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon="favorite" title={t("noFavorites")} description={t("noFavoritesSub")} />
        )}
      </SidebarSection>
    </div>
  );
}

export function AIPlaceholderSidebar() {
  const { t } = useLanguage();
  return (
    <div className="sidebar-stack">
      <SidebarSection title="AI Planner" subtitle={t("aiSub")}>
        <div className="ai-placeholder">
          <div className="ai-placeholder-badge">{t("aiBadge")}</div>
          <h3>{t("aiTitle")}</h3>
          <p>{t("aiDesc")}</p>
          <div className="ai-placeholder-list">
            <article>
              <strong>Conversational Planning</strong>
              <span>{t("convPlanSub")}</span>
            </article>
            <article>
              <strong>Live Replanning</strong>
              <span>{t("liveReplanSub")}</span>
            </article>
            <article>
              <strong>Trip Notes</strong>
              <span>{t("tripNotesSub")}</span>
            </article>
          </div>
        </div>
      </SidebarSection>
    </div>
  );
}

export function HotelsPlaceholderSidebar() {
  const { t } = useLanguage();
  return (
    <div className="sidebar-stack">
      <SidebarSection title="Hotels" subtitle={t("hotelsSub")}>
        <div className="ai-placeholder">
          <div className="ai-placeholder-badge">{t("hotelsBadge")}</div>
          <h3>{t("hotelsTitle")}</h3>
          <p>{t("hotelsDesc")}</p>
          <div className="ai-placeholder-list">
            <article>
              <strong>Route-aware stay</strong>
              <span>{t("routeAwareSub")}</span>
            </article>
            <article>
              <strong>Budget bands</strong>
              <span>{t("budgetBandsSub")}</span>
            </article>
          </div>
        </div>
      </SidebarSection>
    </div>
  );
}

export function FavoriteDetailSidebar({ favorite, onBack, onDelete }) {
  const { t, lang } = useLanguage();
  if (!favorite) return null;

  return (
    <div className="sidebar-stack">
      <SidebarSection
        title={getDisplayPlaceName(favorite, lang)}
        subtitle={t("favoriteDetail")}
        actions={
          <div className="sidebar-button-row sidebar-button-row-inline">
            <button type="button" className="small-button" onClick={onBack}>
              {t("backToList")}
            </button>
            <button type="button" className="small-button is-danger" onClick={() => onDelete(favorite)}>
              {t("removeFromFav")}
            </button>
          </div>
        }
      >
        <div className="detail-panel-body">
          <CategoryPills kinds={favorite.kinds} />
          <div className="detail-stat-list">
            <div className="metric-pill">
              <strong>{new Date(favorite.created_at).toLocaleString()}</strong>
              <span>{t("addedOn")}</span>
            </div>
            <div className="metric-pill">
              <strong>{Number(favorite.lat).toFixed(4)}, {Number(favorite.lon).toFixed(4)}</strong>
              <span>{t("coordinates")}</span>
            </div>
          </div>
        </div>
      </SidebarSection>
    </div>
  );
}
