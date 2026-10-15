import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";

// Sparse control points — enough to define the curve shape
const CONTROL = [
  [41.008, 28.978], // İstanbul
  [40.80,  27.90 ],
  [40.20,  26.80 ],
  [39.40,  25.50 ],
  [38.70,  24.30 ],
  [38.30,  23.90 ],
  [37.984, 23.728], // Atina
  [37.60,  22.50 ],
  [37.30,  20.80 ],
  [37.80,  19.00 ],
  [38.80,  17.20 ],
  [39.80,  15.30 ],
  [40.70,  13.80 ],
  [41.903, 12.496], // Roma
];

// Densify: 20 interpolated points per segment → ~260 points total → buttery smooth
function densify(pts, perSegment = 20) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [la1, lo1] = pts[i];
    const [la2, lo2] = pts[i + 1];
    for (let j = 0; j < perSegment; j++) {
      const t = j / perSegment;
      out.push([la1 + (la2 - la1) * t, lo1 + (lo2 - lo1) * t]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const ROUTE = densify(CONTROL);

// Map city coords to nearest dense route index
const ISTANBUL_IDX = 0;
const ATHENS_IDX   = Math.round((6 / (CONTROL.length - 1)) * (ROUTE.length - 1));
const ROME_IDX     = ROUTE.length - 1;

const CITIES = [
  { name: "İstanbul", coords: CONTROL[0],  routeIdx: ISTANBUL_IDX },
  { name: "Atina",    coords: CONTROL[6],  routeIdx: ATHENS_IDX   },
  { name: "Roma",     coords: CONTROL[13], routeIdx: ROME_IDX     },
];

// Interpolate position along route (0→1)
function getPlanePosition(v) {
  const t = Math.min(v, 0.9999) * (ROUTE.length - 1);
  const i = Math.floor(t);
  const f = t - i;
  const [la1, lo1] = ROUTE[i];
  const [la2, lo2] = ROUTE[Math.min(i + 1, ROUTE.length - 1)];
  return [la1 + (la2 - la1) * f, lo1 + (lo2 - lo1) * f];
}

// Clockwise bearing from north between two waypoints
function getPlaneBearing(v) {
  const t = Math.min(v, 0.9999) * (ROUTE.length - 1);
  const i = Math.floor(t);
  const [la1, lo1] = ROUTE[i];
  const [la2, lo2] = ROUTE[Math.min(i + 1, ROUTE.length - 1)];
  const toRad = (d) => (d * Math.PI) / 180;
  const φ1 = toRad(la1), φ2 = toRad(la2), Δλ = toRad(lo2 - lo1);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

const CRUISE_ZOOM = 7;

function createCityIcon() {
  return L.divIcon({
    className: "",
    iconSize:   [20, 20],
    iconAnchor: [10, 10],
    html: `<div class="city-marker">
             <div class="city-pulse-ring"></div>
             <div class="city-dot"></div>
           </div>`,
  });
}

function MapController({ mapRef }) {
  const map = useMap();
  useEffect(() => { mapRef.current = map; }, [map, mapRef]);
  return null;
}

export default function LandingMap({ scrollProgress }) {
  const mapRef      = useRef(null);
  const polylineRef = useRef(null);
  const planeRef    = useRef(null);
  const [visitedCount, setVisitedCount] = useState(1);

  // City icon is the same for all (always pulsing)
  const cityIcon = useMemo(() => createCityIcon(), []);

  const planeIcon = useMemo(() => L.divIcon({
    className: "",
    iconSize:   [34, 34],
    iconAnchor: [17, 17],
    html: `<div class="plane-wrap">
      <svg width="34" height="34" viewBox="0 0 24 24" fill="#1b4332"
           style="filter:drop-shadow(0 2px 6px rgba(0,0,0,0.30))">
        <path d="M21 16v-2l-8-5V3.5C13 2.67 12.33 2 11.5 2S10 2.67 10
                 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>
      </svg>
    </div>`,
  }), []);

  useEffect(() => {
    if (!scrollProgress) return;
    return scrollProgress.on("change", (v) => {
      // Draw route line up to current plane position
      const count = Math.max(2, Math.round(v * (ROUTE.length - 1)) + 1);
      polylineRef.current?.setLatLngs(ROUTE.slice(0, count));

      // Move plane + rotate
      const pos     = getPlanePosition(v);
      const bearing = getPlaneBearing(v);
      planeRef.current?.setLatLng(pos);
      const wrap = planeRef.current?._icon?.querySelector(".plane-wrap");
      if (wrap) wrap.style.transform = `rotate(${bearing}deg)`;

      // Map follows the plane — only pan, no zoom change (avoids tile jitter)
      mapRef.current?.panTo(pos, { animate: false, noMoveStart: true });

      // Reveal city markers as the plane passes each city
      const idx = Math.round(v * (ROUTE.length - 1));
      const visited = idx >= ROME_IDX - 5 ? 3 : idx >= ATHENS_IDX - 5 ? 2 : 1;
      setVisitedCount((prev) => Math.max(prev, visited));
    });
  }, [scrollProgress]);

  return (
    <MapContainer
      center={CITIES[0].coords}
      zoom={CRUISE_ZOOM}
      zoomControl={false}
      dragging={false}
      scrollWheelZoom={false}
      doubleClickZoom={false}
      touchZoom={false}
      keyboard={false}
      style={{ width: "100%", height: "100%" }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        maxZoom={20}
      />
      <Polyline
        ref={polylineRef}
        positions={ROUTE.slice(0, 2)}
        pathOptions={{ color: "#1b4332", weight: 3, opacity: 0.75, dashArray: "10 6" }}
      />
      {CITIES.slice(0, visitedCount).map((city) => (
        <Marker
          key={city.name}
          position={city.coords}
          icon={cityIcon}
          zIndexOffset={500}
        >
          <Tooltip permanent direction="top" offset={[0, -14]} className="landing-map-label">
            {city.name}
          </Tooltip>
        </Marker>
      ))}
      <Marker ref={planeRef} position={ROUTE[0]} icon={planeIcon} zIndexOffset={1000} />
      <MapController mapRef={mapRef} />
    </MapContainer>
  );
}
