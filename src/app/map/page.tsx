"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { computeRoute } from "@/lib/routing";
import { getElevation } from "@/lib/elevation";
import type { RouteWaypoint, SaveRoutePayload } from "@/types/route";
import SaveRouteForm from "@/components/route/SaveRouteForm";
import { Plus, Undo2, Layers, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import SetioHeader from "@/components/layout/SetioHeader";
import { Xmark } from "iconoir-react";

const RouteMap = dynamic(() => import("@/components/map/RouteMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#F0F0F0]" />,
});

const SECTION_LABEL_CLASS =
  "text-[9px] uppercase tracking-[0.1em] text-[var(--text-muted)]";

function formatCoords(lat: number, lng: number) {
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

function difficultyLabel(gain: number | null) {
  if (!gain) return "UNRATED";
  if (gain >= 1500) return "HC GRADE";
  if (gain >= 900) return "CAT 1";
  if (gain >= 500) return "CAT 2";
  return "CAT 3";
}

export default function MapPage() {
  const [waypoints, setWaypoints] = useState<RouteWaypoint[]>([]);
  const [routeGeometry, setRouteGeometry] = useState<[number, number][] | null>(
    null,
  );
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [estimatedTime, setEstimatedTime] = useState<string | null>(null);
  const [elevationGain, setElevationGain] = useState<number | null>(null);
  const [elevationLoss, setElevationLoss] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [hoverCoords, setHoverCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [tileLayer, setTileLayer] = useState<"default" | "toner-lite">(
    "default",
  );

  const router = useRouter();
  const supabase = createClient();

  const updateRoute = useCallback(async (wps: RouteWaypoint[]) => {
    if (wps.length < 2) {
      setRouteGeometry(null);
      setDistanceKm(null);
      setEstimatedTime(null);
      setElevationGain(null);
      setElevationLoss(null);
      return;
    }

    setLoading(true);
    try {
      const result = await computeRoute(wps);
      if (result) {
        setRouteGeometry(result.geometry);
        setDistanceKm(result.distanceKm);
        setEstimatedTime(result.estimatedTime);

        const elevData = await getElevation(result.geometry);
        setElevationGain(elevData.gain);
        setElevationLoss(elevData.loss);
      }
    } catch (err) {
      console.error("Failed to compute route:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleAddWaypoint = useCallback(
    (latlng: { lat: number; lng: number }) => {
      const newWaypoints = [...waypoints, { lat: latlng.lat, lng: latlng.lng }];
      setWaypoints(newWaypoints);
      updateRoute(newWaypoints);
    },
    [waypoints, updateRoute],
  );

  const handleUndo = () => {
    if (waypoints.length === 0) return;
    const next = waypoints.slice(0, -1);
    setWaypoints(next);
    updateRoute(next);
  };

  const handleRemoveWaypoint = (index: number) => {
    const next = waypoints.filter((_, i) => i !== index);
    setWaypoints(next);
    updateRoute(next);
  };

  const handleWaypointDrag = useCallback(
    (index: number, latlng: { lat: number; lng: number }) => {
      const next = [...waypoints];
      next[index] = { lat: latlng.lat, lng: latlng.lng };
      setWaypoints(next);
      updateRoute(next);
    },
    [waypoints, updateRoute],
  );

  const handleSave = async (payload: SaveRoutePayload, photo: File | null) => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const user = session?.user ?? null;

    if (!user) throw new Error("Not authenticated");

    let photo_url: string | null = null;

    if (photo) {
      const fileExt = photo.name.split(".").pop();
      const filePath = `${user.id}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("route-photos")
        .upload(filePath, photo);
      if (uploadError) throw new Error(uploadError.message);

      const { data: urlData } = supabase.storage
        .from("route-photos")
        .getPublicUrl(filePath);
      photo_url = urlData.publicUrl;
    }

    const { error } = await supabase.from("routes").insert({
      user_id: user.id,
      ...payload,
      photo_url,
    });

    if (error) throw new Error(error.message);
    router.push("/dashboard?saved=true");
  };

  return (
    <div className="h-screen w-screen overflow-hidden rounded-none bg-(--bg-color) text-(--text-main) [font-family:var(--font-space-mono)]">
      <SetioHeader active={null} showLogin={false} blurred />

      <div className="flex h-full w-full flex-col pt-20 lg:flex-row">
        <aside className="absolute bottom-0 left-0 right-0 z-20 flex h-[44vh] w-full shrink-0 flex-col overflow-y-auto border-t border-(--line-light) bg-(--bg-color) lg:relative lg:h-auto lg:w-[380px] lg:border-r lg:border-t-0">
          <div className="border-b border-(--line-light) p-8">
            <h2 className="mb-6 text-2xl uppercase [font-family:var(--font-space-grotesk)]">
              Route Builder
            </h2>

            <div className="mb-8 grid grid-cols-2 gap-6">
              <div className="border-l border-(--line-light) pl-3">
                <span className="block text-lg font-medium [font-family:var(--font-space-grotesk)]">
                  {distanceKm ? `${distanceKm.toFixed(1)} KM` : "0.0 KM"}
                </span>
                <span className={SECTION_LABEL_CLASS}>Distance</span>
              </div>
              <div className="border-l border-(--line-light) pl-3">
                <span className="block text-lg font-medium [font-family:var(--font-space-grotesk)]">
                  {Math.round(elevationGain ?? 0).toLocaleString("en-US")} M
                </span>
                <span className={SECTION_LABEL_CLASS}>Elev. Gain</span>
              </div>
              <div className="border-l border-(--line-light) pl-3">
                <span className="block text-lg font-medium [font-family:var(--font-space-grotesk)]">
                  {estimatedTime ?? "00:00:00"}
                </span>
                <span className={SECTION_LABEL_CLASS}>Est. Time</span>
              </div>
              <div className="border-l border-(--line-light) pl-3">
                <div className="mt-1 inline-block border border-(--text-main) px-3 py-1 text-[10px] font-bold uppercase">
                  {difficultyLabel(elevationGain)}
                </div>
                <span className="mt-1 block text-[9px] uppercase tracking-widest text-(--text-muted)">
                  Difficulty
                </span>
              </div>
            </div>
          </div>

          <div className="flex-1 p-8">
            <div className="mb-6 text-[9px] uppercase tracking-widest text-(--text-muted)">
              Waypoint Sequence
            </div>

            {waypoints.length === 0 ? (
              <p className="text-[11px] text-(--text-muted)">
                Click the map to add your first waypoint.
              </p>
            ) : (
              waypoints.map((wp, index) => {
                const isLast = index === waypoints.length - 1;
                return (
                  <div
                    key={`${wp.lat}-${wp.lng}-${index}`}
                    className="relative flex items-start gap-4 pb-6"
                  >
                    {!isLast && (
                      <span className="absolute left-[5px] top-[15px] bottom-0 w-px bg-[var(--line-light)]" />
                    )}
                    <span
                      className={`z-[2] mt-1 h-3 w-3 rounded-full border-2 border-[var(--text-main)] ${
                        isLast
                          ? "bg-[var(--text-main)]"
                          : "bg-[var(--bg-color)]"
                      }`}
                    />
                    <div className="flex-1">
                      <div className="mb-1 text-[11px] font-bold uppercase">
                        {index === 0
                          ? "Start Point"
                          : isLast
                            ? "Final Summit"
                            : `Waypoint ${index}`}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        {formatCoords(wp.lat, wp.lng)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveWaypoint(index)}
                      className="px-1 text-base text-[var(--text-muted)]"
                      aria-label="Remove waypoint"
                    >
                      ×
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-(--line-light) p-8">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSaveOpen(true);
              }}
              disabled={waypoints.length < 2}
              className="border border-(--text-main) bg-(--text-main) px-8 py-4 text-center text-[11px] font-bold uppercase tracking-widest text-(--bg-color) disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save Route
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSaveOpen(false);
                setWaypoints([]);
                setRouteGeometry(null);
                router.push("/dashboard");
              }}
              className="flex items-center justify-center gap-2 border border-(--text-main) bg-transparent px-8 py-4 text-center text-[11px] font-bold uppercase tracking-widest transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-(--text-main) hover:text-(--bg-color)"
            >
              <Xmark height={16} width={16} /> Cancel
            </button>
          </div>
        </aside>

        <main className="relative flex-1 overflow-hidden bg-[#F0F0F0]">
          <RouteMap
            id="route-map"
            waypoints={waypoints}
            routeGeometry={routeGeometry}
            onMapClick={handleAddWaypoint}
            onWaypointDrag={handleWaypointDrag}
            onMapMouseMove={(latlng) => setHoverCoords(latlng)}
            className="h-full w-full"
            tileLayer={tileLayer}
          />

          {loading && (
            <div className="absolute bottom-4 left-4 z-[1000] border border-(--line-light) bg-[rgba(245,245,245,0.95)] px-3 py-2 text-[10px] uppercase tracking-widest">
              Snapping to roads...
            </div>
          )}

          <div className="absolute right-8 top-8 z-1000 flex flex-col gap-2">
            <button
              type="button"
              title="Add Point"
              className="flex h-12 w-12 items-center justify-center border border-(--line-light) bg-(--bg-color) transition-all hover:border-(--text-main) hover:bg-white"
            >
              <Plus className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              title="Undo"
              onClick={handleUndo}
              className="flex h-12 w-12 items-center justify-center border border-(--line-light) bg-(--bg-color) transition-all hover:border-(--text-main) hover:bg-white"
            >
              <Undo2 className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              title="Layers"
              onClick={() =>
                setTileLayer((prev) =>
                  prev === "default" ? "toner-lite" : "default",
                )
              }
              className="flex h-12 w-12 items-center justify-center border border-(--line-light) bg-(--bg-color) transition-all hover:border-(--text-main) hover:bg-white"
            >
              <Layers className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              title="Settings"
              className="flex h-12 w-12 items-center justify-center border border-(--line-light) bg-(--bg-color) transition-all hover:border-(--text-main) hover:bg-white"
            >
              <Settings className="h-[18px] w-[18px]" />
            </button>
          </div>

          <div className="absolute bottom-8 right-8 z-1000">
            <span className="bg-[rgba(245,245,245,0.9)] px-2 py-1 text-[9px] uppercase tracking-widest text-(--text-muted)">
              {hoverCoords
                ? `Lat: ${hoverCoords.lat.toFixed(4)}° Lng: ${hoverCoords.lng.toFixed(4)}°`
                : "Lat: -- Lng: --"}
            </span>
          </div>
        </main>
      </div>

      {saveOpen && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-(--line-light) bg-(--bg-color) p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl uppercase [font-family:var(--font-space-grotesk)]">
                Save Route
              </h3>
              <button
                type="button"
                onClick={() => setSaveOpen(false)}
                className="text-(--text-muted)"
                aria-label="Close save dialog"
              >
                <Xmark width={26} height={26} />
              </button>
            </div>
            <SaveRouteForm
              waypoints={waypoints}
              routeGeometry={routeGeometry}
              distanceKm={distanceKm}
              elevationGain={elevationGain}
              elevationLoss={elevationLoss}
              estimatedTime={estimatedTime}
              onSave={async (payload, photo) => {
                await handleSave(payload, photo);
                setSaveOpen(false);
              }}
              disabled={waypoints.length < 2}
            />
          </div>
        </div>
      )}
    </div>
  );
}
