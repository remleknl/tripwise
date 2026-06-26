import MapView from "../components/MapView";
import { getCategoryAccent, getPlaceCategoryLabels } from "../utils/placeCategories";
import { getDisplayPlaceName } from "../utils/placeNames";

function CategoryPills({ kinds }) {
  const labels = getPlaceCategoryLabels(kinds);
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

export default function FavoriteDetail({ topBar, favorite, onBack, onDelete }) {
  const route = favorite ? [favorite] : [];

  return (
    <main className="page-shell">
      {topBar}
      <section className="detail-page-card">
        <div className="detail-page-header">
          <button type="button" className="small-button" onClick={onBack}>
            Geri Don
          </button>
          <div className="detail-page-actions">
            <button type="button" className="small-button is-danger" onClick={() => onDelete(favorite)}>
              Favoriden Kaldır
            </button>
          </div>
        </div>

        <div className="section-head">
          <h2>{getDisplayPlaceName(favorite)}</h2>
          <CategoryPills kinds={favorite.kinds} />
        </div>

        <div className="selection-tags">
          <span className="selection-tag">{new Date(favorite.created_at).toLocaleString()}</span>
        </div>

        <div className="detail-page-grid detail-page-grid-single">
          <div className="map-card">
            <div className="section-head">
              <h2>Konum</h2>
              <p>Favori mekan haritada gosteriliyor</p>
            </div>
            <MapView route={route} />
          </div>
        </div>
      </section>
    </main>
  );
}
