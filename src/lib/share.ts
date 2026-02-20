import type { RouteWaypoint } from "@/types/route";

export function generateGoogleMapsLink(waypoints: RouteWaypoint[]): string {
  if (waypoints.length < 2) return "";

  const origin = waypoints[0];
  const destination = waypoints[waypoints.length - 1];
  const intermediates = waypoints.slice(1, -1);

  let url = `https://www.google.com/maps/dir/?api=1`;
  url += `&origin=${origin.lat},${origin.lng}`;
  url += `&destination=${destination.lat},${destination.lng}`;
  url += `&travelmode=bicycling`;

  if (intermediates.length > 0) {
    const waypointStr = intermediates
      .map((w) => `${w.lat},${w.lng}`)
      .join("|");
    url += `&waypoints=${encodeURIComponent(waypointStr)}`;
  }

  return url;
}

export function generateShareLink(routeId: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/explore/${routeId}`;
  }
  return `/explore/${routeId}`;
}
