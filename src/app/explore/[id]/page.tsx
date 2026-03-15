"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import RouteActions from "@/components/route/RouteActions";
import SetioNavbar from "@/components/layout/SetioNavbar";
import SchematicMap from "@/components/map/SchematicMap";
import type { CycleRoute } from "@/types/route";
import type { User } from "@supabase/supabase-js";

const RouteMap = dynamic(() => import("@/components/map/RouteMap"), {
  ssr: false,
  loading: () => (
    <div
      className="setio-map-grid-bg"
      style={{ position: "absolute", inset: 0 }}
    />
  ),
});

interface RouteComment {
  id: string;
  user_email: string;
  body: string;
  created_at: string;
}

interface WeatherData {
  temperature: number;
  windspeed: number;
  winddirection: number;
}

function windDirLabel(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function ElevationSVG({ distanceKm }: { distanceKm: number | null }) {
  const dist = distanceKm ?? 0;
  const labels = [0, dist * 0.2, dist * 0.4, dist * 0.6, dist * 0.8, dist].map(
    (v) => (v > 0 ? `${v.toFixed(1)}km` : "0km"),
  );

  return (
    <div className="setio-route-elevation-chart">
      <svg
        style={{ width: "100%", height: "100%" }}
        preserveAspectRatio="none"
        viewBox="0 0 1000 100"
      >
        <path
          d="M0,100 L0,90 L100,85 L200,75 L300,70 L400,55 L500,50 L600,35 L700,25 L800,20 L900,10 L1000,5 L1000,100 Z"
          fill="rgba(26, 26, 26, 0.05)"
        />
        <path
          d="M0,90 L100,85 L200,75 L300,70 L400,55 L500,50 L600,35 L700,25 L800,20 L900,10 L1000,5"
          stroke="var(--text-main)"
          strokeWidth="1.5"
          fill="none"
        />
        <line
          x1="200"
          y1="0"
          x2="200"
          y2="100"
          stroke="#CCCCCC"
          strokeDasharray="4"
        />
        <line
          x1="400"
          y1="0"
          x2="400"
          y2="100"
          stroke="#CCCCCC"
          strokeDasharray="4"
        />
        <line
          x1="600"
          y1="0"
          x2="600"
          y2="100"
          stroke="#CCCCCC"
          strokeDasharray="4"
        />
        <line
          x1="800"
          y1="0"
          x2="800"
          y2="100"
          stroke="#CCCCCC"
          strokeDasharray="4"
        />
      </svg>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "8px",
        }}
      >
        {labels.map((l, i) => (
          <span key={i} className="setio-route-stat-unit">
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ExploreRoutePage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const commentBodyRef = useRef<HTMLTextAreaElement>(null);

  const [route, setRoute] = useState<CycleRoute | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<RouteComment[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [mapView, setMapView] = useState<"leaflet" | "schematic">("schematic");

  useEffect(() => {
    const fetchData = async () => {
      const [
        { data: routeData },
        {
          data: { session },
        },
        { data: commentsData },
      ] = await Promise.all([
        supabase
          .from("routes")
          .select("*")
          .eq("id", params.id)
          .eq("is_public", true)
          .single(),
        supabase.auth.getSession(),
        supabase
          .from("route_comments")
          .select("id, user_email, body, created_at")
          .eq("route_id", params.id)
          .order("created_at", { ascending: false }),
      ]);

      setRoute(routeData as CycleRoute | null);
      setUser(session?.user ?? null);
      setComments((commentsData as RouteComment[]) ?? []);
      setLoading(false);

      if (routeData && (routeData as CycleRoute).waypoints?.length > 0) {
        const wp = (routeData as CycleRoute).waypoints[0];
        fetchWeather(wp.lat, wp.lng);
      }
    };

    fetchData();
  }, [params.id, supabase]);

  const fetchWeather = async (lat: number, lng: number) => {
    setWeatherLoading(true);
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`,
      );
      const json = await res.json();
      if (json.current_weather) {
        setWeather({
          temperature: json.current_weather.temperature,
          windspeed: json.current_weather.windspeed,
          winddirection: json.current_weather.winddirection,
        });
      }
    } catch {
      // silently fail — weather is non-critical
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleSubmitComment = async () => {
    const body = commentBodyRef.current?.value.trim();
    if (!body || !user || !route) return;
    setSubmitting(true);
    setCommentError(null);

    const newComment: RouteComment = {
      id: crypto.randomUUID(),
      user_email: user.email ?? "Anonymous",
      body,
      created_at: new Date().toISOString(),
    };

    setComments((prev) => [newComment, ...prev]);
    if (commentBodyRef.current) commentBodyRef.current.value = "";

    const { error } = await supabase.from("route_comments").insert({
      route_id: route.id,
      user_id: user.id,
      user_email: user.email ?? "Anonymous",
      body,
    });

    if (error) {
      setComments((prev) => prev.filter((c) => c.id !== newComment.id));
      setCommentError("Failed to post comment. Please try again.");
    }
    setSubmitting(false);
  };

  const handleAuthRequired = () => {
    router.push(`/auth/login?redirect=/explore/${params.id}`);
  };

  if (loading) {
    return (
      <div className="setio-route-detail-layout">
        <SetioNavbar />
        <div className="setio-route-loading">Acquiring Route Data...</div>
      </div>
    );
  }

  if (!route) {
    return (
      <div className="setio-route-not-found">
        <SetioNavbar />
        <span className="setio-route-meta-label">Error / 404</span>
        <h2 className="setio-route-title" style={{ fontSize: "32px" }}>
          Route Not Found
        </h2>
        <p className="setio-route-review-text">
          This route may have been removed or made private.
        </p>
        <Link
          href="/explore"
          className="setio-btn"
          style={{ marginTop: "8px" }}
        >
          ← Back to Explore
        </Link>
      </div>
    );
  }

  const location = [route.city, route.state].filter(Boolean).join(" • ");

  return (
    <div className="setio-route-detail-layout">
      <SetioNavbar />

      <div className="setio-route-detail-grid">
        {/* Sidebar */}
        <aside className="setio-route-sidebar">
          <Link
            href="/explore"
            className="setio-route-meta-label"
            style={{
              cursor: "pointer",
              textDecoration: "none",
              borderBottom: "1px solid var(--line-light)",
              paddingBottom: "2px",
              marginBottom: "24px",
              display: "inline-block",
            }}
          >
            ← Back to Explore
          </Link>
          {location && (
            <span className="setio-route-meta-label">{location}</span>
          )}
          <h1 className="setio-route-title">{route.name}</h1>

          <div className="setio-route-stats-grid">
            <div className="setio-route-stat-item">
              <span className="setio-route-stat-value">
                {route.distance_km ?? "—"}
              </span>
              <span className="setio-route-stat-unit">Distance km</span>
            </div>
            <div className="setio-route-stat-item">
              <span className="setio-route-stat-value">
                {route.elevation_gain != null
                  ? route.elevation_gain.toLocaleString()
                  : "—"}
              </span>
              <span className="setio-route-stat-unit">Elev Gain m</span>
            </div>
            <div className="setio-route-stat-item">
              <span className="setio-route-stat-value">
                {route.elevation_loss != null
                  ? route.elevation_loss.toLocaleString()
                  : "—"}
              </span>
              <span className="setio-route-stat-unit">Elev Loss m</span>
            </div>
            <div className="setio-route-stat-item">
              <span className="setio-route-stat-value">
                {route.estimated_time ?? "—"}
              </span>
              <span className="setio-route-stat-unit">Est. Time</span>
            </div>
          </div>

          {/* Current Conditions */}
          <span className="setio-route-meta-label">Current Conditions</span>
          <div className="setio-route-weather-card">
            <div className="setio-route-weather-flex">
              {weatherLoading ? (
                <span
                  className="setio-route-stat-unit"
                  style={{ opacity: 0.5 }}
                >
                  Fetching...
                </span>
              ) : weather ? (
                <>
                  <div>
                    <span className="setio-route-stat-value">
                      {weather.temperature}°C
                    </span>
                    <span className="setio-route-stat-unit">Temperature</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className="setio-route-stat-value">
                      {windDirLabel(weather.winddirection)}{" "}
                      {Math.round(weather.windspeed)}
                    </span>
                    <span className="setio-route-stat-unit">Wind km/h</span>
                  </div>
                </>
              ) : (
                <span
                  className="setio-route-stat-unit"
                  style={{ opacity: 0.5 }}
                >
                  No location data
                </span>
              )}
            </div>
          </div>

          {route.description && (
            <>
              <span className="setio-route-meta-label">About</span>
              <p
                className="setio-route-review-text"
                style={{ marginBottom: "32px" }}
              >
                {route.description}
              </p>
            </>
          )}

          <div className="setio-route-section-divider" />

          {/* Download & Share */}
          <span className="setio-route-meta-label">Download & Share</span>
          {!user && (
            <p
              className="setio-route-review-text"
              style={{ marginBottom: "12px" }}
            >
              Sign in to download or use this route.
            </p>
          )}
          <div className="setio-route-actions-bar">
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
          </div>

          <div className="setio-route-section-divider" />

          {/* Community Comments */}
          <span className="setio-route-meta-label">Community Comments</span>

          {comments.length === 0 ? (
            <p className="setio-route-review-text" style={{ opacity: 0.5 }}>
              No comments yet. Be the first.
            </p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="setio-route-review-item">
                <div className="setio-route-review-header">
                  <span>{c.user_email.split("@")[0].toUpperCase()}</span>
                  <span>{new Date(c.created_at).toLocaleDateString()}</span>
                </div>
                <p className="setio-route-review-text">{c.body}</p>
              </div>
            ))
          )}

          {user ? (
            <div style={{ marginBottom: "24px" }}>
              <textarea
                ref={commentBodyRef}
                placeholder="Share your experience on this route..."
                style={{
                  width: "100%",
                  background: "#EBEBEB",
                  border: "none",
                  padding: "12px",
                  fontFamily: "var(--font-mono-setio)",
                  fontSize: "11px",
                  color: "var(--text-main)",
                  resize: "none",
                  outline: "none",
                  minHeight: "72px",
                  marginBottom: "8px",
                  display: "block",
                }}
              />
              {commentError && (
                <p
                  className="setio-route-stat-unit"
                  style={{ color: "#FF3B30", marginBottom: "8px" }}
                >
                  {commentError}
                </p>
              )}
              <button
                onClick={handleSubmitComment}
                disabled={submitting}
                className="setio-route-segment-tag"
                style={{
                  cursor: submitting ? "not-allowed" : "pointer",
                  opacity: submitting ? 0.5 : 1,
                  background: "var(--text-main)",
                  color: "var(--bg-color)",
                  border: "1px solid var(--text-main)",
                }}
              >
                {submitting ? "Posting..." : "Post Comment"}
              </button>
            </div>
          ) : (
            <p
              className="setio-route-review-text"
              style={{ marginBottom: "16px" }}
            >
              <Link
                href={`/auth/login?redirect=/explore/${route.id}`}
                style={{ color: "var(--text-main)", fontWeight: 700 }}
              >
                Sign in
              </Link>{" "}
              to leave a comment.
            </p>
          )}
        </aside>

        {/* Map Viewport */}
        <main className="setio-route-map-viewport">
          {mapView === "leaflet" ? (
            <RouteMap
              id="route-map"
              waypoints={route.waypoints}
              routeGeometry={route.route_geometry}
              interactive={true}
              className="absolute inset-0 w-full h-full"
              tileLayer="toner-lite"
              showOnlyEndpoints={true}
            />
          ) : (
            <SchematicMap
              waypoints={route.waypoints}
              routeName={route.name}
              elevationGain={route.elevation_gain}
            />
          )}
        </main>

        {/* Map toggle — outside viewport so Leaflet z-index can't bury it */}
        <div
          style={{
            position: "fixed",
            top: "96px",
            right: "16px",
            display: "flex",
            flexDirection: "row",
            zIndex: 99999,
            pointerEvents: "all",
          }}
        >
          <button
            className={`setio-map-toggle-btn${mapView === "leaflet" ? " active" : ""}`}
            onClick={() => setMapView("leaflet")}
          >
            Map
          </button>
          <button
            className={`setio-map-toggle-btn${mapView === "schematic" ? " active" : ""}`}
            onClick={() => setMapView("schematic")}
          >
            Schematic
          </button>
        </div>

        {/* Elevation Panel */}
        <footer className="setio-route-elevation-panel">
          <div className="setio-route-elevation-header">
            <div>
              <span className="setio-route-meta-label">Elevation Profile</span>
              <span
                className="setio-route-stat-unit"
                style={{ display: "block", marginTop: "4px" }}
              >
                <span className="setio-route-live-dot" />
                Real-time Telemetry Overlay
              </span>
            </div>
            <div style={{ textAlign: "right" }}>
              <span className="setio-route-stat-unit">
                {route.elevation_gain != null
                  ? `Max Gain: ${route.elevation_gain}m`
                  : "Elevation Data"}
              </span>
            </div>
          </div>
          <ElevationSVG distanceKm={route.distance_km} />
        </footer>
      </div>
    </div>
  );
}
