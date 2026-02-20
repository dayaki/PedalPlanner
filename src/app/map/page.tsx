"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RotateCcw, Undo2, Smartphone } from "lucide-react";
import { computeRoute } from "@/lib/routing";
import { getElevation } from "@/lib/elevation";
import { createClient } from "@/lib/supabase/client";
import RouteDetails from "@/components/route/RouteDetails";
import SaveRouteForm from "@/components/route/SaveRouteForm";
import type { RouteWaypoint, SaveRoutePayload } from "@/types/route";
import { useRouter } from "next/navigation";

const RouteMap = dynamic(() => import("@/components/map/RouteMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[600px] w-full bg-gray-100 rounded-lg animate-pulse flex items-center justify-center">
      <p className="text-gray-400">Loading map...</p>
    </div>
  ),
});

export default function MapPage() {
  const [waypoints, setWaypoints] = useState<RouteWaypoint[]>([]);
  const [routeGeometry, setRouteGeometry] = useState<[number, number][] | null>(
    null,
  );
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [estimatedTime, setEstimatedTime] = useState<string | null>(null);
  const [elevationGain, setElevationGain] = useState<number | null>(null);
  const [elevationLoss, setElevationLoss] = useState<number | null>(null);
  const [elevations, setElevations] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const updateRoute = useCallback(async (wps: RouteWaypoint[]) => {
    if (wps.length < 2) {
      setRouteGeometry(null);
      setDistanceKm(null);
      setEstimatedTime(null);
      setElevationGain(null);
      setElevationLoss(null);
      setElevations([]);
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
        setElevations(elevData.elevations);
      }
    } catch (err) {
      console.error("Failed to compute route:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleMapClick = useCallback(
    (latlng: { lat: number; lng: number }) => {
      const newWaypoints = [...waypoints, { lat: latlng.lat, lng: latlng.lng }];
      setWaypoints(newWaypoints);
      updateRoute(newWaypoints);
    },
    [waypoints, updateRoute],
  );

  const handleReset = () => {
    setWaypoints([]);
    setRouteGeometry(null);
    setDistanceKm(null);
    setEstimatedTime(null);
    setElevationGain(null);
    setElevationLoss(null);
    setElevations([]);
  };

  const handleUndoLastWaypoint = () => {
    if (waypoints.length === 0) return;
    const newWaypoints = waypoints.slice(0, -1);
    setWaypoints(newWaypoints);
    updateRoute(newWaypoints);
  };

  const handleWaypointDrag = useCallback(
    (index: number, latlng: { lat: number; lng: number }) => {
      const newWaypoints = [...waypoints];
      newWaypoints[index] = { lat: latlng.lat, lng: latlng.lng };
      setWaypoints(newWaypoints);
      updateRoute(newWaypoints);
    },
    [waypoints, updateRoute],
  );

  const handleSave = async (payload: SaveRoutePayload, photo: File | null) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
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
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)]">
      <div className="flex-1 relative">
        <div className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-md">
          <h1 className="text-lg font-bold text-gray-900">Plan a Route</h1>
          <p className="text-xs text-gray-500">
            Click to place waypoints. Drag markers to adjust. Add more points to
            guide the route.
          </p>
        </div>
        <div className="absolute top-4 right-4 z-[1000] flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleUndoLastWaypoint}
            disabled={waypoints.length === 0}
            className="bg-white/90 backdrop-blur-sm shadow-md"
          >
            <Undo2 className="h-4 w-4 mr-1.5" />
            Undo
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            disabled={waypoints.length === 0}
            className="bg-white/90 backdrop-blur-sm shadow-md"
          >
            <RotateCcw className="h-4 w-4 mr-1.5" />
            Reset
          </Button>
        </div>

        <RouteMap
          id="route-map"
          waypoints={waypoints}
          routeGeometry={routeGeometry}
          onMapClick={handleMapClick}
          onWaypointDrag={handleWaypointDrag}
          className="h-full w-full"
        />
        {loading && (
          <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-md">
            <p className="text-sm text-gray-500 animate-pulse">
              Snapping to roads...
            </p>
          </div>
        )}
      </div>

      <div className="w-full lg:w-96 lg:h-full overflow-y-auto border-l bg-white p-4 space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Route Details</CardTitle>
          </CardHeader>
          <CardContent>
            {waypoints.length < 2 ? (
              <p className="text-sm text-gray-400">
                Place at least 2 waypoints to see route details.
              </p>
            ) : (
              <RouteDetails
                distanceKm={distanceKm}
                estimatedTime={estimatedTime}
                elevationGain={elevationGain}
                elevationLoss={elevationLoss}
                elevations={elevations}
              />
            )}
          </CardContent>
        </Card>

        {waypoints.length >= 2 && (
          <>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Save Route</CardTitle>
              </CardHeader>
              <CardContent>
                <SaveRouteForm
                  waypoints={waypoints}
                  routeGeometry={routeGeometry}
                  distanceKm={distanceKm}
                  elevationGain={elevationGain}
                  elevationLoss={elevationLoss}
                  estimatedTime={estimatedTime}
                  onSave={handleSave}
                />
              </CardContent>
            </Card>

            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
              <div className="flex items-start gap-2">
                <Smartphone className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    How to follow this route
                  </p>
                  <ol className="text-xs text-blue-700 mt-1.5 space-y-1 list-decimal list-inside">
                    <li>Save your route, then go to your dashboard</li>
                    <li>Download the GPX file from the route page</li>
                    <li>
                      Open the GPX file on your phone (Google Maps, Komoot, or
                      Ride with GPS) or upload it to your cycling computer
                      (Garmin, Wahoo)
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
