"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import RouteCard from "@/components/route/RouteCard";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Plus,
  Loader2,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import type { CycleRoute } from "@/types/route";

function DashboardContent() {
  const [routes, setRoutes] = useState<CycleRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const justSaved = searchParams.get("saved") === "true";
  const [showSavedToast, setShowSavedToast] = useState(justSaved);
  const supabase = createClient();

  useEffect(() => {
    if (!justSaved) return;
    window.history.replaceState(null, "", "/dashboard");
    const timer = setTimeout(() => setShowSavedToast(false), 4000);
    return () => clearTimeout(timer);
  }, [justSaved]);

  useEffect(() => {
    const fetchRoutes = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("routes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      setRoutes((data as CycleRoute[]) || []);
      setLoading(false);
    };

    fetchRoutes();
  }, [supabase]);

  const handleDelete = async (routeId: string) => {
    if (!confirm("Are you sure you want to delete this route?")) return;
    setDeleting(routeId);
    const { error } = await supabase.from("routes").delete().eq("id", routeId);
    if (!error) {
      setRoutes((prev) => prev.filter((r) => r.id !== routeId));
    }
    setDeleting(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-green-700" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {showSavedToast && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-800 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
          <p className="text-sm font-medium">Route saved successfully!</p>
        </div>
      )}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="h-7 w-7 text-green-700" />
          <h1 className="text-3xl font-bold text-gray-900">My Routes</h1>
        </div>
        <Link href="/map">
          <Button className="bg-green-700 hover:bg-green-800">
            <Plus className="h-4 w-4 mr-1.5" />
            New Route
          </Button>
        </Link>
      </div>

      {routes.length === 0 ? (
        <div className="text-center py-20">
          <LayoutDashboard className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-500">No routes yet</h3>
          <p className="text-sm text-gray-400 mt-1 mb-6">
            Start planning your first cycling route!
          </p>
          <Link href="/welcome">
            <Button className="bg-green-700 hover:bg-green-800">
              <Plus className="h-4 w-4 mr-1.5" />
              Plan a Route
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {routes.map((route) => (
            <div key={route.id} className="relative group">
              <RouteCard
                route={route}
                href={route.is_public ? `/explore/${route.id}` : `/dashboard`}
                showVisibility
              />
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleDelete(route.id);
                }}
                className="absolute top-3 right-3 p-1.5 rounded-md bg-white/80 hover:bg-red-50 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                disabled={deleting === route.id}
              >
                {deleting === route.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-green-700" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
