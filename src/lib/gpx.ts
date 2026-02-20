import type { RouteWaypoint } from "@/types/route";

export function generateGPX(
  name: string,
  coordinates: [number, number][],
  waypoints?: RouteWaypoint[]
): string {
  const timestamp = new Date().toISOString();

  const wptElements = waypoints
    ? waypoints
        .map(
          (w, i) =>
            `  <wpt lat="${w.lat}" lon="${w.lng}"><name>Waypoint ${i + 1}</name></wpt>`
        )
        .join("\n")
    : "";

  const trkpts = coordinates
    .map(([lat, lng]) => `      <trkpt lat="${lat}" lon="${lng}"></trkpt>`)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="CycleRoute Planner"
  xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${escapeXml(name)}</name>
    <time>${timestamp}</time>
  </metadata>
${wptElements}
  <trk>
    <name>${escapeXml(name)}</name>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function downloadGPX(name: string, coordinates: [number, number][], waypoints?: RouteWaypoint[]) {
  const gpxContent = generateGPX(name, coordinates, waypoints);
  const blob = new Blob([gpxContent], { type: "application/gpx+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name.replace(/[^a-zA-Z0-9]/g, "_")}.gpx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
