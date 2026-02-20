import type { RouteWaypoint } from "@/types/route";

const OSRM_BASE = "https://router.project-osrm.org/route/v1/driving";
const AVG_CYCLING_SPEED_KMH = 15;

function haversineKm(a: RouteWaypoint, b: RouteWaypoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinLng *
      sinLng;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function decodePolyline(encoded: string): [number, number][] {
  const coords: [number, number][] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let b: number;
    let shift = 0;
    let result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    coords.push([lat / 1e5, lng / 1e5]);
  }

  return coords;
}

async function routeSegment(
  a: RouteWaypoint,
  b: RouteWaypoint,
): Promise<{ geometry: [number, number][]; distanceKm: number } | null> {
  const coords = `${a.lng},${a.lat};${b.lng},${b.lat}`;
  const url = `${OSRM_BASE}/${coords}?overview=full&geometries=polyline`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();
    if (data.code !== "Ok" || !data.routes?.length) return null;

    const route = data.routes[0];
    return {
      geometry: decodePolyline(route.geometry),
      distanceKm: route.distance / 1000,
    };
  } catch {
    return null;
  }
}

export async function computeRoute(waypoints: RouteWaypoint[]) {
  if (waypoints.length < 2) return null;

  const allGeometry: [number, number][] = [];
  let totalKm = 0;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const segment = await routeSegment(waypoints[i], waypoints[i + 1]);

    if (segment) {
      const pts = i === 0 ? segment.geometry : segment.geometry.slice(1);
      allGeometry.push(...pts);
      totalKm += segment.distanceKm;
    } else {
      allGeometry.push([waypoints[i].lat, waypoints[i].lng]);
      if (i === waypoints.length - 2) {
        allGeometry.push([waypoints[i + 1].lat, waypoints[i + 1].lng]);
      }
      totalKm += haversineKm(waypoints[i], waypoints[i + 1]);
    }
  }

  const distanceKm = Math.round(totalKm * 100) / 100;
  const durationMinutes = Math.round((totalKm / AVG_CYCLING_SPEED_KMH) * 60);
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  const estimatedTime = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  return {
    geometry: allGeometry,
    distanceKm,
    estimatedTime,
    durationMinutes,
  };
}
