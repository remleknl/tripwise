import MapView from "../components/MapView";
import { getCategoryAccent, getPlaceCategoryLabels } from "../utils/placeCategories";
import { formatVisitTime, getPlaceStory, shouldShowPlaceStory } from "../utils/placeInsights";
import { getDisplayPlaceName } from "../utils/placeNames";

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

export default function SavedPlanDetail({ topBar, plan, onBack, onLoad, onDelete }) {
  const detail = plan?.plan;
  const route = detail?.route || [];
  const metrics = detail?.metrics;

  return (
    <main className="page-shell">
      {topBar}
      <section className="detail-page-card">
        <div className="detail-page-header">
          <button type="button" className="small-button" onClick={onBack}>
            Geri Don
          </button>
          <div className="detail-page-actions">
            <button type="button" className="secondary-button" onClick={() => onLoad(plan.id)}>
              Plani Yukle
            </button>
            <button type="button" className="small-button is-danger" onClick={() => onDelete(plan.id)}>
              Plani Sil
            </button>
          </div>
        </div>

        <div className="section-head">
          <h2>{plan.title}</h2>
          <p>{plan.city} · {plan.days} gün · {plan.route_label}</p>
        </div>

        <div className="selection-tags">
          {plan.interests.map((interest) => (
            <span key={interest} className="selection-tag">
              {interest}
            </span>
          ))}
        </div>

        {metrics && (
          <div className="metrics-strip">
            <div className="metric-pill">
              <strong>{metrics.distance_km} km</strong>
              <span>Toplam rota</span>
            </div>
            <div className="metric-pill">
              <strong>{metrics.estimated_walk_minutes} dk</strong>
              <span>Yuruyus</span>
            </div>
          </div>
        )}

        <div className="detail-page-grid">
          <div className="map-card">
            <div className="section-head">
              <h2>Harita</h2>
              <p>{route.length} durak</p>
            </div>
            <MapView route={route} />
          </div>

          <div className="list-card">
            <div className="section-head">
              <h2>Günlük Plan</h2>
              <p>{detail?.day_plans?.length || 0} günlük dağılım</p>
            </div>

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
                            {place.is_landmark && <span className="landmark-pill">Öne çıkan yer</span>}
                            {place.score && <span className="quality-pill">Kalite skoru {place.score}</span>}
                            {shouldShowPlaceStory(place) && (
                              <details className="stop-details">
                                <summary>Bu yer hakkında</summary>
                                <div className="stop-details-body">
                                  {getPlaceStory(place) && <p>{getPlaceStory(place)}</p>}
                                  <p>
                                    <strong>Önerilen süre:</strong> {formatVisitTime(place)} ayırabilirsin.
                                  </p>
                                </div>
                              </details>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            ) : (
              <div className="empty-state">Bu plan icin detay bulunamadi.</div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
