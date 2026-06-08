import { useEffect } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { getDisplayPlaceName } from "../utils/placeNames";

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

export default function MapView({ route, highlightedPlace = null }) {
  const center = route?.length ? [route[0].lat, route[0].lon] : [41.0082, 28.9784];
  const line = (route || []).map((p) => [p.lat, p.lon]);
  const mapHeight = route?.length ? 420 : 340;

  return (
    <MapContainer center={center} zoom={13} style={{ height: mapHeight, width: "100%" }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitRouteBounds route={route || []} />
      {route?.map((p, idx) => (
        <CircleMarker
          key={`${p.name}-${idx}`}
          center={[p.lat, p.lon]}
          radius={isSamePlace(p, highlightedPlace) ? 10 : 7}
          pathOptions={{
            color: isSamePlace(p, highlightedPlace) ? "#d47d1f" : "#2f5d50",
            fillColor: isSamePlace(p, highlightedPlace) ? "#f2b56a" : "#4f8b77",
            fillOpacity: 0.95,
            weight: isSamePlace(p, highlightedPlace) ? 3 : 2,
          }}
        >
          {isSamePlace(p, highlightedPlace) && (
            <Tooltip direction="top" offset={[0, -8]} opacity={1}>
              {getDisplayPlaceName(p)}
            </Tooltip>
          )}
        </CircleMarker>
      ))}
      {line.length >= 2 && <Polyline positions={line} />}
    </MapContainer>
  );
}
