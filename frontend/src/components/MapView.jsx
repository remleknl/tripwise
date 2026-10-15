import { useEffect } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { getDisplayPlaceName } from "../utils/placeNames";
import { getCategoryAccent } from "../utils/placeCategories";

function isSamePlace(a, b) {
  if (!a || !b) {
    return false;
  }

  return (
    a.name === b.name &&
    Number(a.lat).toFixed(5) === Number(b.lat).toFixed(5) &&
    Number(a.lon).toFixed(5) === Number(b.lon).toFixed(5)
  );
}

function FitRouteBounds({ route }) {
  const map = useMap();

  useEffect(() => {
    if (!route?.length) {
      map.setView([41.0082, 28.9784], 12);
      return;
    }

    const bounds = route.map((place) => [place.lat, place.lon]);
    if (bounds.length === 1) {
      map.setView(bounds[0], 15);
      return;
    }

    map.fitBounds(bounds, {
      padding: [40, 40],
      maxZoom: 16,
    });
  }, [map, route]);

  return null;
}

export default function MapView({ route, highlightedPlace = null, className = "", fullHeight = false }) {
  const center = route?.length ? [route[0].lat, route[0].lon] : [41.0082, 28.9784];
  const line = (route || []).map((p) => [p.lat, p.lon]);
  const mapHeight = fullHeight ? "100%" : route?.length ? 420 : 340;

  return (
    <MapContainer
      center={center}
      zoom={13}
      className={className}
      style={{ height: mapHeight, width: "100%" }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      <FitRouteBounds route={route || []} />
      {route?.map((p, idx) => (
        (() => {
          const accent = getCategoryAccent(p.kinds);
          const isHighlighted = isSamePlace(p, highlightedPlace);

          return (
            <CircleMarker
              key={`${p.name}-${idx}`}
              center={[p.lat, p.lon]}
              radius={isHighlighted ? 10 : 7}
              pathOptions={{
                color: isHighlighted ? accent.colors.text : accent.colors.marker,
                fillColor: isHighlighted ? accent.colors.marker : accent.colors.markerFill,
                fillOpacity: 0.98,
                weight: isHighlighted ? 3 : 2,
              }}
            >
              {isHighlighted && (
                <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                  {getDisplayPlaceName(p)}
                </Tooltip>
              )}
            </CircleMarker>
          );
        })()
      ))}
      {line.length >= 2 && (
        <Polyline
          positions={line}
          pathOptions={{
            color: "#1B4332",
            weight: 4,
            opacity: 0.72,
          }}
        />
      )}
    </MapContainer>
  );
}
