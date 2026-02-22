"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { CycleRoute } from "@/types/route";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

const SECTION_LABEL_CLASS =
  "mb-6 block text-[10px] uppercase tracking-[0.3em] text-[var(--text-muted)]";

function formatDisplayName(rawName: string) {
  const parts = rawName
    .replace(/[._-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1));

  if (parts.length <= 1) {
    return { first: parts[0] ?? "Rider", second: "" };
  }

  return {
    first: parts[0],
    second: parts.slice(1).join(" "),
  };
}

function parseDurationHours(input: string | null) {
  if (!input) return 0;
  const parts = input.split(":").map((part) => Number(part));
  if (parts.some((part) => Number.isNaN(part))) return 0;

  if (parts.length === 3) {
    return parts[0] + parts[1] / 60 + parts[2] / 3600;
  }

  if (parts.length === 2) {
    return parts[0] / 60 + parts[1] / 3600;
  }

  return 0;
}

function formatActivityDate(iso: string) {
  const date = new Date(iso);
  const month = date
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  const day = String(date.getDate()).padStart(2, "0");
  return `${month} ${day}`;
}

function routePoints(route: CycleRoute) {
  if (route.route_geometry && route.route_geometry.length > 1) {
    return route.route_geometry;
  }

  if (route.waypoints && route.waypoints.length > 1) {
    return route.waypoints.map((wp) => [wp.lat, wp.lng] as [number, number]);
  }

  return [] as [number, number][];
}

function routePath(route: CycleRoute) {
  const points = routePoints(route);
  if (points.length < 2) {
    return "M10,35 Q30,10 50,28 T90,12";
  }

  const lats = points.map(([lat]) => lat);
  const lngs = points.map(([, lng]) => lng);

  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const latRange = maxLat - minLat || 1;
  const lngRange = maxLng - minLng || 1;

  const sampled = points.filter(
    (_, i) => i % Math.max(1, Math.floor(points.length / 20)) === 0,
  );

  return sampled
    .map(([lat, lng], i) => {
      const x = 10 + ((lng - minLng) / lngRange) * 80;
      const y = 40 - ((lat - minLat) / latRange) * 30;
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
}

function DashboardHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-100 flex items-center justify-between border-b border-(--line-light) bg-(--bg-color) px-4 py-4 md:px-12 md:py-6">
      <div className="text-lg font-medium tracking-[-0.02em] [font-family:var(--font-space-grotesk)] md:text-2xl">
        PEDAL®PLANNER
      </div>
      <nav className="flex gap-3 md:gap-8">
        <Link
          href="/discover"
          className="text-[10px] font-bold uppercase tracking-widest text-(--text-main) md:text-[11px]"
        >
          Discover
        </Link>
        <Link
          href="/dashboard"
          className="border-b-2 border-(--text-main) pb-1 text-[10px] font-bold uppercase tracking-widest text-(--text-main) md:text-[11px]"
        >
          Dashboard
        </Link>
        <Link
          href="#"
          className="text-[10px] font-bold uppercase tracking-widest text-(--text-main) md:text-[11px]"
        >
          Analysis
        </Link>
        <Link
          href="/community"
          className="text-[10px] font-bold uppercase tracking-widest text-(--text-main) md:text-[11px]"
        >
          Community
        </Link>
      </nav>
    </header>
  );
}

export default function DashboardPage() {
  const [routes, setRoutes] = useState<CycleRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState("Erik Sørensen");
  const [location, setLocation] = useState("Oslo, Norway");
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const rawName =
        (user.user_metadata?.full_name as string | undefined) ||
        (user.user_metadata?.name as string | undefined) ||
        user.email?.split("@")[0] ||
        "Erik Sørensen";
      const city = user.user_metadata?.city as string | undefined;
      const country = user.user_metadata?.country as string | undefined;
      const resolvedLocation =
        city && country
          ? `${city}, ${country}`
          : city || country || "Oslo, Norway";

      setDisplayName(rawName);
      setLocation(resolvedLocation);

      const { data } = await supabase
        .from("routes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      setRoutes((data as CycleRoute[]) ?? []);
      setLoading(false);
    };

    load();
  }, [supabase]);

  const name = useMemo(() => formatDisplayName(displayName), [displayName]);

  const recentThirtyDays = useMemo(() => {
    const boundary = new Date();
    boundary.setDate(boundary.getDate() - 30);
    return routes.filter((route) => new Date(route.created_at) >= boundary);
  }, [routes]);

  const metrics = useMemo(() => {
    const totalKm = recentThirtyDays.reduce(
      (sum, route) => sum + (route.distance_km ?? 0),
      0,
    );
    const totalElev = recentThirtyDays.reduce(
      (sum, route) => sum + (route.elevation_gain ?? 0),
      0,
    );
    const totalHours = recentThirtyDays.reduce(
      (sum, route) => sum + parseDurationHours(route.estimated_time),
      0,
    );
    const avgSpeed = totalHours > 0 ? totalKm / totalHours : 0;

    return {
      totalKm,
      totalElev,
      avgSpeed,
      segments: recentThirtyDays.length,
    };
  }, [recentThirtyDays]);

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  const activity = routes.slice(0, 3);
  const savedRoutes = routes.slice(0, 3);
  const isEmptyDashboard = routes.length === 0;

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[var(--bg-color)]">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--text-main)]" />
      </div>
    );
  }

  return (
    <div className="h-screen overflow-auto bg-[var(--bg-color)] text-[var(--text-main)] [font-family:var(--font-space-mono)] md:overflow-hidden">
      <DashboardHeader />

      <main className="grid h-full grid-cols-1 pt-20 md:grid-cols-[350px_1fr_300px]">
        <aside className="flex flex-col border-b border-[var(--line-light)] p-6 md:border-b-0 md:border-r md:p-12">
          <div className="mb-12">
            <span className={SECTION_LABEL_CLASS}>Athlete Profile</span>
            <h2 className="mb-2 text-[32px] uppercase [font-family:var(--font-space-grotesk)]">
              {name.first}
              <br />
              {name.second}
            </h2>
            <div className="mt-4 border-l border-[var(--line-light)] pl-4">
              <span
                className={`text-sm ${isEmptyDashboard ? "text-[var(--text-muted)]" : ""}`}
              >
                {isEmptyDashboard ? "— — —" : "CAT 2 Specialist"}
              </span>
              <span className="block text-[11px] text-[var(--text-muted)]">
                {isEmptyDashboard ? "Location Not Set" : location}
              </span>
            </div>
          </div>

          <div>
            <span className={SECTION_LABEL_CLASS}>Achievements</span>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {isEmptyDashboard ? (
                <>
                  <div className="flex aspect-square items-center justify-center border border-dashed border-[var(--line-light)] text-xs opacity-30">
                    ○
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-dashed border-[var(--line-light)] text-xs opacity-30">
                    ○
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-dashed border-[var(--line-light)] text-xs opacity-30">
                    ○
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-dashed border-[var(--line-light)] text-xs opacity-30">
                    ○
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-dashed border-[var(--line-light)] text-xs opacity-30">
                    ○
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-dashed border-[var(--line-light)] text-xs opacity-30">
                    ○
                  </div>
                </>
              ) : (
                <>
                  <div className="flex aspect-square items-center justify-center border border-(--line-light) text-xs">
                    ▲
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-(--line-light) text-xs">
                    100
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-(--line-light) text-xs">
                    ⚡
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-(--line-light) text-xs opacity-20">
                    ○
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-(--line-light) text-xs opacity-20">
                    ○
                  </div>
                  <div className="flex aspect-square items-center justify-center border border-(--line-light) text-xs opacity-20">
                    ○
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-3">
            <span className={SECTION_LABEL_CLASS}>Toolbox</span>
            <Link
              href="/map"
              className="flex justify-between border border-(--text-main) bg-[#1A1A1A] px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-white transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
            >
              Create New Route <span>+</span>
            </Link>
            <button
              type="button"
              className="flex justify-between border border-(--text-main) bg-transparent px-6 py-4 text-left text-[10px] font-bold uppercase tracking-[0.1em] text-(--text-main) transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[var(--text-main)] hover:text-[var(--bg-color)]"
            >
              Upload GPX <span>↑</span>
            </button>
            <button
              type="button"
              onClick={() => signOut()}
              className="flex justify-between border border-[var(--text-main)] bg-transparent px-6 py-4 text-left text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--text-main)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[var(--text-main)] hover:text-[var(--bg-color)]"
            >
              Logout <span>↻</span>
            </button>
          </div>
        </aside>

        <section className="overflow-y-auto bg-[#FBFBFB] p-6 [background-image:radial-gradient(var(--line-light)_0.5px,transparent_0.5px)] [background-size:20px_20px] md:p-12">
          <span className={SECTION_LABEL_CLASS}>
            Performance Metrics // 30 Days
          </span>
          <div className="mb-16 grid grid-cols-2 gap-6">
            <div
              className={`pl-4 ${isEmptyDashboard ? "border-l border-dashed border-[var(--line-light)]" : "border-l border-[var(--text-main)]"}`}
            >
              <div
                className={`mb-1 text-5xl leading-none [font-family:var(--font-space-grotesk)] ${isEmptyDashboard ? "text-[var(--line-light)]" : ""}`}
              >
                {isEmptyDashboard ? "0" : metrics.totalKm.toFixed(1)}
              </div>
              <div
                className={`text-[11px] ${isEmptyDashboard ? "text-[var(--text-muted)]" : ""}`}
              >
                Kilometers Traveled
              </div>
            </div>
            <div
              className={`pl-4 ${isEmptyDashboard ? "border-l border-dashed border-[var(--line-light)]" : "border-l border-[var(--text-main)]"}`}
            >
              <div
                className={`mb-1 text-5xl leading-none [font-family:var(--font-space-grotesk)] ${isEmptyDashboard ? "text-[var(--line-light)]" : ""}`}
              >
                {isEmptyDashboard
                  ? "0"
                  : Math.round(metrics.totalElev).toLocaleString("en-US")}
              </div>
              <div
                className={`text-[11px] ${isEmptyDashboard ? "text-[var(--text-muted)]" : ""}`}
              >
                Elevation Gain (m)
              </div>
            </div>
            <div
              className={`pl-4 ${isEmptyDashboard ? "border-l border-dashed border-[var(--line-light)]" : "border-l border-[var(--text-main)]"}`}
            >
              <div
                className={`mb-1 text-5xl leading-none [font-family:var(--font-space-grotesk)] ${isEmptyDashboard ? "text-[var(--line-light)]" : ""}`}
              >
                {isEmptyDashboard ? "—" : metrics.avgSpeed.toFixed(1)}
              </div>
              <div
                className={`text-[11px] ${isEmptyDashboard ? "text-[var(--text-muted)]" : ""}`}
              >
                Avg. Speed (km/h)
              </div>
            </div>
            <div
              className={`pl-4 ${isEmptyDashboard ? "border-l border-dashed border-[var(--line-light)]" : "border-l border-[var(--text-main)]"}`}
            >
              <div
                className={`mb-1 text-5xl leading-none [font-family:var(--font-space-grotesk)] ${isEmptyDashboard ? "text-[var(--line-light)]" : ""}`}
              >
                {isEmptyDashboard ? "0" : metrics.segments}
              </div>
              <div
                className={`text-[11px] ${isEmptyDashboard ? "text-[var(--text-muted)]" : ""}`}
              >
                Segments Conquered
              </div>
            </div>
          </div>
          {isEmptyDashboard && (
            <div className="mb-16 border-l border-transparent pl-4 text-[11px] text-[var(--text-muted)]">
              Complete your first ride to unlock metrics
            </div>
          )}

          <span className={SECTION_LABEL_CLASS}>Recent Activity</span>
          <div className="flex flex-col gap-8">
            {isEmptyDashboard ? (
              <div className="flex flex-col items-center justify-center border-t border-black/5 py-20 text-center">
                <svg
                  className="mb-6 h-16 w-16 opacity-20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M5.5 17C7.433 17 9 15.433 9 13.5C9 11.567 7.433 10 5.5 10C3.567 10 2 11.567 2 13.5C2 15.433 3.567 17 5.5 17Z" />
                  <path d="M18.5 17C20.433 17 22 15.433 22 13.5C22 11.567 20.433 10 18.5 10C16.567 10 15 11.567 15 13.5C15 15.433 16.567 17 18.5 17Z" />
                  <path d="M15 13.5H9" />
                  <path d="M12 13.5L14 8H17" />
                  <path d="M10 8L12 13.5" />
                </svg>
                <h4 className="mb-6 text-base uppercase text-[var(--text-muted)] [font-family:var(--font-space-grotesk)]">
                  No rides logged yet
                </h4>
                <Link
                  href="/map"
                  className="mx-auto flex justify-between border border-[var(--text-main)] bg-[#1A1A1A] px-6 py-4 text-left text-[10px] font-bold uppercase tracking-[0.1em] text-white transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                >
                  Upload your first ride
                </Link>
              </div>
            ) : (
              activity.map((route) => (
                <div
                  key={route.id}
                  className="flex gap-6 border-b border-black/5 pb-6"
                >
                  <div className="w-[60px] shrink-0 text-[10px] text-[var(--text-muted)]">
                    {formatActivityDate(route.created_at)}
                  </div>
                  <div>
                    <h4 className="mb-1 text-base uppercase [font-family:var(--font-space-grotesk)]">
                      {route.name}
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {(route.distance_km ?? 0).toFixed(1)}km •{" "}
                      {Math.round(route.elevation_gain ?? 0)}m Climb •{" "}
                      {route.estimated_time ?? "00:00:00"}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <aside className="border-t border-[var(--line-light)] bg-[var(--bg-color)] px-6 py-8 md:border-l md:border-t-0 md:py-12">
          <span className={SECTION_LABEL_CLASS}>Saved Routes</span>

          {isEmptyDashboard ? (
            <>
              <Link href="/map" className="mb-8 block cursor-pointer">
                <div className="mb-3 flex h-[120px] w-full items-center justify-center border border-dashed border-[var(--line-light)] bg-transparent text-2xl text-[var(--line-light)]">
                  +
                </div>
                <div>
                  <h5 className="text-xs uppercase text-[var(--text-muted)] [font-family:var(--font-space-grotesk)]">
                    Save a route to see it here
                  </h5>
                </div>
              </Link>

              <Link href="/discover" className="mb-8 block cursor-pointer">
                <div className="mb-3 flex h-[120px] w-full items-center justify-center border border-dashed border-[var(--line-light)] bg-transparent text-2xl text-[var(--line-light)]">
                  +
                </div>
                <div>
                  <h5 className="text-xs uppercase text-[var(--text-muted)] [font-family:var(--font-space-grotesk)]">
                    Explore new territories
                  </h5>
                </div>
              </Link>

              <Link href="/map" className="mb-8 block cursor-pointer">
                <div className="mb-3 flex h-[120px] w-full items-center justify-center border border-dashed border-[var(--line-light)] bg-transparent text-2xl text-[var(--line-light)]">
                  +
                </div>
                <div>
                  <h5 className="text-xs uppercase text-[var(--text-muted)] [font-family:var(--font-space-grotesk)]">
                    Plan your next ascent
                  </h5>
                </div>
              </Link>
            </>
          ) : (
            savedRoutes.map((route) => (
              <Link
                key={route.id}
                href={route.is_public ? `/explore/${route.id}` : "/map"}
                className="mb-8 block cursor-pointer"
              >
                <div className="relative mb-3 h-[120px] w-full overflow-hidden border border-[var(--line-light)] bg-[#EAEAEA]">
                  <svg
                    className="absolute inset-0 opacity-30"
                    viewBox="0 0 100 50"
                    aria-hidden="true"
                  >
                    <path
                      d={routePath(route)}
                      stroke="#1A1A1A"
                      fill="none"
                      strokeWidth="1"
                    />
                  </svg>
                </div>
                <div>
                  <h5 className="text-sm uppercase [font-family:var(--font-space-grotesk)]">
                    {route.name}
                  </h5>
                  <p className="mt-1 text-[9px] uppercase text-[var(--text-muted)]">
                    {(route.distance_km ?? 0).toFixed(1)} km /{" "}
                    {Math.round(
                      route.elevation_gain ?? route.elevation_loss ?? 0,
                    )}
                    m {route.elevation_gain ? "climb" : "drop"}
                  </p>
                </div>
              </Link>
            ))
          )}
        </aside>
      </main>
    </div>
  );
}
