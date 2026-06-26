import { getCategoryAccent, getPlaceCategoryLabels } from "../utils/placeCategories";
import { formatVisitTime, getPlaceStory, shouldShowPlaceStory } from "../utils/placeInsights";
import { getDisplayPlaceName } from "../utils/placeNames";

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
  return (
    <div className="weather-card">
      <div className="weather-card-head">
        <strong>Hava durumu</strong>
        <span>{weather.length ? `${weather.length} günlük görünüm` : "Tahmin bekleniyor"}</span>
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
        <div className="weather-card-empty">Rota üretildiğinde günlük tahmin burada görünecek.</div>
      )}
    </div>
  );
}

function RouteSummary({ metrics, routeCount, dayCount, routeLabel }) {
  if (!metrics) {
    return null;
  }

  return (
    <div className="route-summary-grid">
      <article className="route-summary-card route-summary-card-primary">
        <span className="route-summary-label">Aktif rota</span>
        <strong>{routeLabel}</strong>
        <p>{routeCount} durak, {dayCount} gün</p>
      </article>
      <article className="route-summary-card">
        <span className="route-summary-label">Toplam rota</span>
        <strong>{metrics.distance_km} km</strong>
        <p>Tahmini yürüyüş mesafesi</p>
      </article>
      <article className="route-summary-card">
        <span className="route-summary-label">Yürüyüş</span>
        <strong>{metrics.estimated_walk_minutes} dk</strong>
        <p>Şehir içi transfer süresi</p>
      </article>
      <article className="route-summary-card">
        <span className="route-summary-label">Toplam süre</span>
        <strong>{metrics.estimated_total_minutes} dk</strong>
        <p>Ziyaret dahil yaklaşık tempo</p>
      </article>
    </div>
  );
}

function CategoryPills({ kinds, hideLandmark = false }) {
  const labels = getPlaceCategoryLabels(kinds).filter(
    (label) => !(hideLandmark && label === "Öne çıkan yer")
  );
  const accent = getCategoryAccent(kinds);

  if (!labels.length) {
    return <p className="category-fallback">Kategori bilgisi yok</p>;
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
  return (
    <div className="sidebar-stack">
      <SidebarSection
        title="Yeni Rota"
        subtitle="Gezini tek panelden kur, rota oluşunca aynı alanda incele."
        actions={
          summary.hasRoute ? (
            <button type="button" className="small-button" onClick={onShowRoute}>
              Mevcut rotayı aç
            </button>
          ) : null
        }
      >
        <form className="planner-form planner-form-compact" onSubmit={onSubmit}>
          <label className="field">
            <span>Ülke</span>
            <div className="autocomplete">
              <input
                value={planner.countryInput}
                onChange={(e) => handlers.setCountryInput(e.target.value)}
                onFocus={handlers.openCountryMenu}
                onBlur={handlers.closeCountryMenu}
                onKeyDown={handlers.handleCountryKeyDown}
                placeholder="Ülke ara"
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
            <span>Şehir</span>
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
            <span>Bölge / Semt</span>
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
            <span>Tarih</span>
            <input type="date" min={today} value={planner.startDate} onChange={(e) => handlers.setStartDate(e.target.value)} />
          </label>

          <label className="field">
            <span>Gün sayısı</span>
            <select value={planner.days} onChange={(e) => handlers.setDays(Number(e.target.value))}>
              {[1, 2, 3].map((value) => (
                <option key={value} value={value}>
                  {value} gün
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Plan temposu</span>
            <select value={planner.intensity} onChange={(e) => handlers.setIntensity(e.target.value)}>
              {options.intensityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="interest-group">
            <legend>İlgi alanları</legend>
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
              {loading ? "Plan oluşturuluyor..." : "Plan oluştur"}
            </button>
            <button type="button" className="secondary-button" onClick={onSavePlan}>
              Geçerli planı kaydet
            </button>
          </div>
          {saveMessage && <p className="save-text">{saveMessage}</p>}
          {err && <p className="error-text">{err}</p>}
        </form>
      </SidebarSection>

      <SidebarSection title="Plan Özeti" subtitle={summary.displayLocation}>
        <div className="sidebar-summary-grid">
          <div className="summary-card">
            <span className="summary-label">Süre</span>
            <strong>{planner.days} gün</strong>
          </div>
          <div className="summary-card">
            <span className="summary-label">Tempo</span>
            <strong>{summary.selectedIntensityLabel}</strong>
          </div>
          <div className="summary-card summary-card-wide">
            <span className="summary-label">İlgi alanları</span>
            <div className="selection-tags">
              {summary.selectedInterestLabels.length ? (
                summary.selectedInterestLabels.map((option) => (
                  <span key={option.value} className="selection-tag">
                    {option.label}
                  </span>
                ))
              ) : (
                <span className="selection-tag is-muted">Seçim yok</span>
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
  showAlternativeRoutes,
  loading,
  err,
  draggedStop,
  hoveredPlace,
  isHoveredPlace,
  favoriteLookup,
  getReplacementCandidates,
  onBackToPlanner,
  onSelectRoute,
  onToggleAlternatives,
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
  return (
    <div className="sidebar-stack">
      <SidebarSection
        title="Rota"
        subtitle={
          activeRouteOption
            ? `${activeRouteOption.route.length} durak planlandı`
            : "Plan oluşturduğunda rota burada görünecek"
        }
        actions={
          <div className="sidebar-button-row sidebar-button-row-inline">
            <button type="button" className="small-button" onClick={onBackToPlanner}>
              Planı düzenle
            </button>
            <button type="button" className="secondary-button" onClick={onSavePlan}>
              Kaydet
            </button>
          </div>
        }
      >
        <div className="toolbar-row">
          <button
            type="button"
            className={`toggle-chip ${showAlternativeRoutes ? "is-active" : ""}`}
            onClick={onToggleAlternatives}
            disabled={routeOptions.length <= 1}
          >
            Alternatif rotalar
            <span>{showAlternativeRoutes ? "Açık" : "Kapalı"}</span>
          </button>
        </div>

        {showAlternativeRoutes && routeOptions.length > 1 && (
          <div className="route-switcher">
            {routeOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`route-option-button ${selectedRouteKey === option.key ? "is-active" : ""}`}
                onClick={() => onSelectRoute(option.key)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        <RouteSummary
          metrics={activeRouteOption?.metrics}
          routeCount={activeRouteOption?.route?.length || 0}
          dayCount={activeRouteOption?.dayPlans?.length || 0}
          routeLabel={activeRouteOption?.label || "Ana Rota"}
        />

        {loading && <div className="info-banner">Yeni rota hesaplanıyor...</div>}
        {!loading && !err && activeRouteOption && (
          <>
            <div className="info-banner is-success">
              {activeRouteOption.label} gösteriliyor. Harita ve liste aynı ekranda senkron.
            </div>
            <div className="info-banner">Bir durağa tıklayarak detay panelini açabilirsin.</div>
          </>
        )}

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
                          <span />
                          <span />
                          <span />
                          <span />
                          <span />
                          <span />
                        </span>
                        <div>
                          <strong>{getDisplayPlaceName(place)}</strong>
                          <CategoryPills kinds={place.kinds} hideLandmark={place.is_landmark} />
                          {place.is_landmark && <span className="landmark-pill">Öne çıkan yer</span>}
                          {place.score && <span className="quality-pill">Kalite skoru {place.score}</span>}
                          {shouldShowPlaceStory(place) && (
                            <details className="stop-details" onClick={(e) => e.stopPropagation()}>
                              <summary>Bu yer hakkında</summary>
                              <div className="stop-details-body">
                                {getPlaceStory(place) && <p>{getPlaceStory(place)}</p>}
                                <p>
                                  <strong>Önerilen süre:</strong> {formatVisitTime(place)} ayırabilirsin.
                                </p>
                              </div>
                            </details>
                          )}
                          {getReplacementCandidates(place).length > 0 && (
                            <details className="stop-details" onClick={(e) => e.stopPropagation()}>
                              <summary>Alternatif mekanlarla değiştir</summary>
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
                          className={`favorite-button ${isFavorite ? "is-active" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onFavoriteToggle(place);
                          }}
                          aria-label={isFavorite ? "Favoriden çıkar" : "Favoriye ekle"}
                          title={isFavorite ? "Favoriden çıkar" : "Favoriye ekle"}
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
          <div className="empty-state">Rota listesi henüz oluşmadı.</div>
        )}
      </SidebarSection>
    </div>
  );
}

export function PlaceDetailSidebar({ place, isFavorite, onBack, onFavoriteToggle }) {
  if (!place) {
    return (
      <SidebarSection title="Mekan Detayı" subtitle="Detay görmek için rotadan bir durak seç.">
        <div className="empty-state">Seçili mekan yok.</div>
      </SidebarSection>
    );
  }

  return (
    <div className="sidebar-stack">
      <SidebarSection
        title={getDisplayPlaceName(place)}
        subtitle="Haritadaki seçili durak"
        actions={
          <div className="sidebar-button-row sidebar-button-row-inline">
            <button type="button" className="small-button" onClick={onBack}>
              Rotaya dön
            </button>
            <button
              type="button"
              className={`small-button ${isFavorite ? "is-danger" : ""}`}
              onClick={() => onFavoriteToggle(place)}
            >
              {isFavorite ? "Favoriden çıkar" : "Favoriye ekle"}
            </button>
          </div>
        }
      >
        <div className="detail-panel-body">
          <CategoryPills kinds={place.kinds} hideLandmark={place.is_landmark} />
          {place.is_landmark && <span className="landmark-pill">Öne çıkan yer</span>}
          {place.score && <span className="quality-pill">Kalite skoru {place.score}</span>}
          {getPlaceStory(place) && <p>{getPlaceStory(place)}</p>}
          <div className="detail-stat-list">
            <div className="metric-pill">
              <strong>{formatVisitTime(place)}</strong>
              <span>Önerilen ziyaret süresi</span>
            </div>
            <div className="metric-pill">
              <strong>{Number(place.lat).toFixed(4)}, {Number(place.lon).toFixed(4)}</strong>
              <span>Koordinatlar</span>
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
  return (
    <div className="sidebar-stack">
      <SidebarSection
        title="Kayıtlı Planlar"
        subtitle={savedPlans.length ? `${savedPlans.length} plan kayıtlı` : "Henüz kayıtlı plan yok"}
      >
        <div className="collection-hero">
          <div>
            <strong>Plan kütüphanen</strong>
            <p>Kaydettiğin rotaları filtrele, detayına gir veya anında yeniden yükle.</p>
          </div>
          <div className="collection-hero-stats">
            <span>{savedPlans.length}</span>
            <small>plan</small>
          </div>
        </div>
        <div className="filter-row filter-row-single-column">
          <label className="field">
            <span>Planlarda ara</span>
            <input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="Başlık veya rota" />
          </label>
          <label className="field">
            <span>Şehre göre filtrele</span>
            <input value={cityFilter} onChange={(e) => onCityFilterChange(e.target.value)} placeholder="Paris veya İstanbul" />
          </label>
          <label className="field">
            <span>Sıralama</span>
            <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
              <option value="newest">En yeni</option>
              <option value="title">Başlığa göre</option>
              <option value="city">Şehre göre</option>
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
                    {item.city} · {item.days} gün · {item.route_label}
                  </p>
                  <div className="saved-plan-meta">
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                </button>
                <div className="saved-plan-actions">
                  <button type="button" className="small-button" onClick={() => onOpenDetail(item.id)}>
                    Detay
                  </button>
                  <button type="button" className="small-button is-danger" onClick={() => onDelete(item.id)}>
                    Sil
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">Kaydet butonuyla ilk planı ekleyebilirsin.</div>
        )}
      </SidebarSection>
    </div>
  );
}

export function SavedPlanDetailSidebar({ plan, onBack, onLoad, onDelete }) {
  const detail = plan?.plan;
  const route = detail?.route || [];
  const metrics = detail?.metrics;

  if (!plan) {
    return null;
  }

  return (
    <div className="sidebar-stack">
      <SidebarSection
        title={plan.title}
        subtitle={`${plan.city} · ${plan.days} gün · ${plan.route_label}`}
        actions={
          <div className="sidebar-button-row sidebar-button-row-inline">
            <button type="button" className="small-button" onClick={onBack}>
              Listeye dön
            </button>
            <button type="button" className="secondary-button" onClick={() => onLoad(plan.id)}>
              Planı yükle
            </button>
            <button type="button" className="small-button is-danger" onClick={() => onDelete(plan.id)}>
              Sil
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
              <span>Toplam rota</span>
            </div>
            <div className="metric-pill">
              <strong>{metrics.estimated_walk_minutes} dk</strong>
              <span>Yürüyüş</span>
            </div>
            <div className="metric-pill">
              <strong>{route.length}</strong>
              <span>Durak</span>
            </div>
          </div>
        )}
        {detail?.day_plans?.length ? (
          <div className="day-plan-list">
            {detail.day_plans.map((dayPlan) => (
              <section key={dayPlan.day} className="day-plan-card">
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
                <ol className="route-list">
                  {dayPlan.places.map((place, index) => (
                    <li key={`${dayPlan.day}-${place.name}-${index}`} className="route-item route-item-static">
                      <span className="route-index">{index + 1}</span>
                      <div>
                        <strong>{getDisplayPlaceName(place)}</strong>
                        <CategoryPills kinds={place.kinds} hideLandmark={place.is_landmark} />
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        ) : (
          <div className="empty-state">Bu plan için detay bulunamadı.</div>
        )}
      </SidebarSection>
    </div>
  );
}

export function FavoritesSidebar({ favorites, query, sort, onQueryChange, onSortChange, onOpenDetail, onDelete }) {
  return (
    <div className="sidebar-stack">
      <SidebarSection
        title="Favoriler"
        subtitle={favorites.length ? `${favorites.length} mekan favorilendi` : "Henüz favori mekan yok"}
      >
        <div className="collection-hero">
          <div>
            <strong>Kişisel shortlist</strong>
            <p>Beğendiğin mekanları tek yerde tut ve daha sonra rotalara geri ekle.</p>
          </div>
          <div className="collection-hero-stats">
            <span>{favorites.length}</span>
            <small>favori</small>
          </div>
        </div>
        <div className="filter-row filter-row-single-column">
          <label className="field">
            <span>Favorilerde ara</span>
            <input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="Mekan veya kategori" />
          </label>
          <label className="field">
            <span>Sıralama</span>
            <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
              <option value="newest">En yeni</option>
              <option value="name">Ada göre</option>
            </select>
          </label>
        </div>
        {favorites.length > 0 ? (
          <div className="saved-plan-list">
            {favorites.map((item) => (
              <article key={item.id} className="saved-plan-item saved-plan-item-rich">
                <button type="button" className="saved-plan-content" onClick={() => onOpenDetail(item)}>
                  <div className="saved-plan-headline">
                    <strong>{getDisplayPlaceName(item)}</strong>
                    <span className="saved-plan-badge">Favori</span>
                  </div>
                  <CategoryPills kinds={item.kinds} />
                  <div className="saved-plan-meta">
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                </button>
                <div className="saved-plan-actions">
                  <button type="button" className="small-button" onClick={() => onOpenDetail(item)}>
                    Detay
                  </button>
                  <button type="button" className="small-button is-danger" onClick={() => onDelete(item)}>
                    Kaldır
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">Rota listesinden mekanları favorilere ekleyebilirsin.</div>
        )}
      </SidebarSection>
    </div>
  );
}

export function AIPlaceholderSidebar() {
  return (
    <div className="sidebar-stack">
      <SidebarSection
        title="AI Planner"
        subtitle="Yakında: seyahat tercihlerinle konuşarak rota kurma"
      >
        <div className="ai-placeholder">
          <div className="ai-placeholder-badge">Beta roadmap</div>
          <h3>AI destekli gezi asistanı hazırlanıyor</h3>
          <p>
            Burada yakında doğal dil ile rota oluşturma, gün içi optimizasyon ve alternatif mahalle önerileri
            olacak.
          </p>
          <div className="ai-placeholder-list">
            <article>
              <strong>Conversational Planning</strong>
              <span>"Yavaş tempolu 2 günlük Roma planı" gibi komutlarla rota üret.</span>
            </article>
            <article>
              <strong>Live Replanning</strong>
              <span>Hava, kapanış saatleri ve ilgi alanına göre rotayı yeniden sırala.</span>
            </article>
            <article>
              <strong>Trip Notes</strong>
              <span>Seçtiğin duraklar için kısa özetler ve gün sonu notları oluştur.</span>
            </article>
          </div>
        </div>
      </SidebarSection>
    </div>
  );
}

export function HotelsPlaceholderSidebar() {
  return (
    <div className="sidebar-stack">
      <SidebarSection
        title="Hotels"
        subtitle="Yakında: rota ile entegre konaklama önerileri"
      >
        <div className="ai-placeholder">
          <div className="ai-placeholder-badge">Coming soon</div>
          <h3>Konaklama katmanı hazırlanıyor</h3>
          <p>
            Yakında rotana yakın otel önerileri, fiyat karşılaştırma özetleri ve mahalle bazlı kalış
            alternatifleri bu bölümde yer alacak.
          </p>
          <div className="ai-placeholder-list">
            <article>
              <strong>Route-aware stay</strong>
              <span>Seçtiğin duraklara yakın kalış bölgeleri önerilecek.</span>
            </article>
            <article>
              <strong>Budget bands</strong>
              <span>Bütçe seviyesine göre otel kümeleri hızlıca kıyaslanacak.</span>
            </article>
          </div>
        </div>
      </SidebarSection>
    </div>
  );
}

export function FavoriteDetailSidebar({ favorite, onBack, onDelete }) {
  if (!favorite) {
    return null;
  }

  return (
    <div className="sidebar-stack">
      <SidebarSection
        title={getDisplayPlaceName(favorite)}
        subtitle="Favori mekan detayı"
        actions={
          <div className="sidebar-button-row sidebar-button-row-inline">
            <button type="button" className="small-button" onClick={onBack}>
              Listeye dön
            </button>
            <button type="button" className="small-button is-danger" onClick={() => onDelete(favorite)}>
              Favoriden kaldır
            </button>
          </div>
        }
      >
        <div className="detail-panel-body">
          <CategoryPills kinds={favorite.kinds} />
          <div className="detail-stat-list">
            <div className="metric-pill">
              <strong>{new Date(favorite.created_at).toLocaleString()}</strong>
              <span>Eklenme zamanı</span>
            </div>
            <div className="metric-pill">
              <strong>{Number(favorite.lat).toFixed(4)}, {Number(favorite.lon).toFixed(4)}</strong>
              <span>Koordinatlar</span>
            </div>
          </div>
        </div>
      </SidebarSection>
    </div>
  );
}
