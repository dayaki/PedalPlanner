"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import RouteDetails from "@/components/route/RouteDetails";
import RouteActions from "@/components/route/RouteActions";
import { ArrowLeft, Loader2 } from "lucide-react";
import type { CycleRoute } from "@/types/route";
import type { User } from "@supabase/supabase-js";

const RouteMap = dynamic(() => import("@/components/map/RouteMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] w-full bg-gray-100 rounded-lg animate-pulse flex items-center justify-center">
      <p className="text-gray-400">Loading map...</p>
    </div>
  ),
});

export default function ExploreRoutePage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const [route, setRoute] = useState<CycleRoute | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: routeData }, { data: { user: currentUser } }] = await Promise.all([
        supabase
          .from("routes")
          .select("*")
          .eq("id", params.id)
          .eq("is_public", true)
          .single(),
        supabase.auth.getUser(),
      ]);

      setRoute(routeData as CycleRoute | null);
      setUser(currentUser);
      setLoading(false);
    };

    fetchData();
  }, [params.id, supabase]);

  const handleAuthRequired = () => {
    router.push(`/auth/login?redirect=/explore/${params.id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-green-700" />
      </div>
    );
  }

  if (!route) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Route Not Found</h2>
        <p className="text-gray-500 mb-6">
          This route may have been removed or made private.
        </p>
        <Button variant="outline" onClick={() => router.push("/explore")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Explore
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Button
        variant="ghost"
        size="sm"
        className="mb-4"
        onClick={() => router.push("/explore")}
      >
        <ArrowLeft className="h-4 w-4 mr-1.5" />
        Back to Explore
      </Button>

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{route.name}</h1>
        {route.description && (
          <p className="text-gray-600 mt-2">{route.description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RouteMap
            id="route-map"
            waypoints={route.waypoints}
            routeGeometry={route.route_geometry}
            interactive={true}
            className="h-[500px] w-full rounded-lg border"
          />
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Route Details</CardTitle>
            </CardHeader>
            <CardContent>
              <RouteDetails
                distanceKm={route.distance_km}
                estimatedTime={route.estimated_time}
                elevationGain={route.elevation_gain}
                elevationLoss={route.elevation_loss}
                city={route.city}
                state={route.state}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Download & Share</CardTitle>
            </CardHeader>
            <CardContent>
              {!user && (
                <p className="text-sm text-amber-600 mb-3">
                  Sign in to download or use this route.
                </p>
              )}
              <RouteActions
                routeName={route.name}
                waypoints={route.waypoints}
                routeGeometry={route.route_geometry}
                routeId={route.id}
                mapElementId="route-map"
                requireAuth={true}
                isAuthenticated={!!user}
                onAuthRequired={handleAuthRequired}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
