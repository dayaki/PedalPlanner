import { createClient } from "@/lib/supabase/server";
import RouteCard from "@/components/route/RouteCard";
import { Compass } from "lucide-react";
import type { CycleRoute } from "@/types/route";

export default async function ExplorePage() {
  const supabase = await createClient();

  const { data: routes } = await supabase
    .from("routes")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  const publicRoutes = (routes as CycleRoute[]) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Compass className="h-7 w-7 text-green-700" />
          <h1 className="text-3xl font-bold text-gray-900">Explore Routes</h1>
        </div>
        <p className="text-gray-600">
          Discover cycling routes shared by the community. Sign in to download
          or use any route.
        </p>
      </div>

      {publicRoutes.length === 0 ? (
        <div className="text-center py-20">
          <Compass className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-500">
            No public routes yet
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            Be the first to share a route with the community!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publicRoutes.map((route) => (
            <RouteCard key={route.id} route={route} href={`/explore/${route.id}`} />
          ))}
        </div>
      )}
    </div>
  );
}
