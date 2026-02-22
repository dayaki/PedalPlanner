"use client";

import { useEffect, useRef, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { RouteWaypoint } from "@/types/route";

const startIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const endIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const waypointIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface MapClickHandlerProps {
  onMapClick: (latlng: { lat: number; lng: number }) => void;
  onMapMouseMove?: (latlng: { lat: number; lng: number }) => void;
}

function MapClickHandler({ onMapClick, onMapMouseMove }: MapClickHandlerProps) {
  useMapEvents({
    click(e) {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
    mousemove(e) {
      onMapMouseMove?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function LocateUser() {
  const map = useMap();

  useEffect(() => {
    map.locate({ setView: true, maxZoom: 16 });
  }, [map]);

  return null;
}

interface FitBoundsProps {
  geometry: [number, number][] | null;
  waypoints: RouteWaypoint[];
}

function FitBounds({ geometry, waypoints }: FitBoundsProps) {
  const map = useMap();

  useEffect(() => {
    const points =
      geometry || waypoints.map((w) => [w.lat, w.lng] as [number, number]);
    if (points.length > 0) {
      const bounds = L.latLngBounds(points.map(([lat, lng]) => [lat, lng]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [geometry, waypoints, map]);

  return null;
}

interface RouteMapProps {
  waypoints: RouteWaypoint[];
  routeGeometry: [number, number][] | null;
  onMapClick?: (latlng: { lat: number; lng: number }) => void;
  onWaypointDrag?: (
    index: number,
    latlng: { lat: number; lng: number },
  ) => void;
  onMapMouseMove?: (latlng: { lat: number; lng: number }) => void;
  interactive?: boolean;
  className?: string;
  id?: string;
  tileLayer?: "default" | "toner-lite";
  showOnlyEndpoints?: boolean;
}

const TILE_LAYERS = {
  default: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  "toner-lite": {
    url: "https://tiles.stadiamaps.com/tiles/stamen_toner_lite/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://stamen.com/">Stamen Design</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
};

export default function RouteMap({
  waypoints,
  routeGeometry,
  onMapClick,
  onWaypointDrag,
  onMapMouseMove,
  interactive = true,
  className = "h-[600px] w-full",
  id,
  tileLayer = "default",
  showOnlyEndpoints = false,
}: RouteMapProps) {
  const mapRef = useRef<L.Map | null>(null);

  const getIcon = useCallback(
    (index: number) => {
      if (index === 0) return startIcon;
      if (index === waypoints.length - 1 && waypoints.length > 1)
        return endIcon;
      return waypointIcon;
    },
    [waypoints.length],
  );

  const center: [number, number] =
    waypoints.length > 0
      ? [waypoints[0].lat, waypoints[0].lng]
      : [6.5244, 3.3792]; // Lagos, Nigeria as default

  return (
    <div
      id={id}
      className={className}
      style={{ height: "100%", width: "100%" }}
    >
      <MapContainer
        center={center}
        zoom={13}
        className="h-full w-full"
        style={{ height: "100%", width: "100%" }}
        ref={mapRef}
        zoomControl={interactive}
        dragging={interactive}
        scrollWheelZoom={interactive}
      >
        <TileLayer
          attribution={TILE_LAYERS[tileLayer].attribution}
          url={TILE_LAYERS[tileLayer].url}
        />

        {onMapClick && (
          <MapClickHandler
            onMapClick={onMapClick}
            onMapMouseMove={onMapMouseMove}
          />
        )}

        {waypoints.length === 0 && !routeGeometry && <LocateUser />}

        {(routeGeometry || waypoints.length > 0) && (
          <FitBounds geometry={routeGeometry} waypoints={waypoints} />
        )}

        {routeGeometry && (
          <Polyline
            positions={routeGeometry.map(([lat, lng]) => [lat, lng])}
            color="#15803d"
            weight={4}
            opacity={0.8}
          />
        )}

        {waypoints
          .map((wp, i) => ({ wp, i }))
          .filter(
            ({ i }) =>
              !showOnlyEndpoints || i === 0 || i === waypoints.length - 1,
          )
          .map(({ wp, i }) => (
            <Marker
              key={i}
              position={[wp.lat, wp.lng]}
              icon={getIcon(i)}
              draggable={interactive && !!onWaypointDrag}
              eventHandlers={
                onWaypointDrag
                  ? {
                      dragend: (e) => {
                        const marker = e.target;
                        const pos = marker.getLatLng();
                        onWaypointDrag(i, { lat: pos.lat, lng: pos.lng });
                      },
                    }
                  : undefined
              }
            />
          ))}
      </MapContainer>
    </div>
  );
}
