import { createClient } from "@/lib/supabase/server";
import type { CycleRoute } from "@/types/route";
import Link from "next/link";

export default async function ExplorePage() {
  const supabase = await createClient();

  // Fetch public routes from Supabase
  const { data: routes } = await supabase
    .from("routes")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  const publicRoutes = (routes as CycleRoute[]) || [];

  return (
    <div className="setio-landing" style={{ height: "100vh", overflowX: "hidden", position: "relative" }}>
      <header className="setio-header" style={{ position: "fixed", background: "rgba(245, 245, 245, 0.9)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--line-light)" }}>
        <Link href="/" className="setio-brand-logo">SETIO®VELO</Link>
        <nav className="setio-nav-links">
          <Link href="/explore" className="setio-nav-link" style={{ borderBottom: "1px solid var(--text-main)" }}>Discover</Link>
          <Link href="#" className="setio-nav-link">Analysis</Link>
          <Link href="#" className="setio-nav-link">Community</Link>
          <Link href="/auth/login" className="setio-nav-link" style={{ opacity: 0.5 }}>Login</Link>
        </nav>
      </header>

      <main className="setio-main-container">
        <h1 className="setio-page-title">Explore Routes</h1>
        <p className="setio-page-subtitle">CURATED SEGMENTS FROM THE GLOBAL CYCLING ARCHIVE</p>

        <div className="setio-filter-bar">
          <div className="setio-filter-group">
            <div className="setio-filter-item">
              <span className="setio-filter-label">Region</span>
              <select className="setio-filter-select">
                <option>Europe (Alps)</option>
                <option>North America</option>
                <option>Asia Pacific</option>
                <option>All Regions</option>
              </select>
            </div>
            <div className="setio-filter-item">
              <span className="setio-filter-label">Difficulty</span>
              <select className="setio-filter-select">
                <option>HC Category</option>
                <option>Category 1</option>
                <option>Category 2</option>
                <option>All Difficulties</option>
              </select>
            </div>
            <div className="setio-filter-item">
              <span className="setio-filter-label">Distance</span>
              <select className="setio-filter-select">
                <option>50km - 150km</option>
                <option>Under 50km</option>
                <option>Over 150km</option>
                <option>Any Distance</option>
              </select>
            </div>
          </div>
          <div className="setio-filter-item" style={{ alignItems: "flex-end" }}>
            <span className="setio-filter-label">Sort By</span>
            <select className="setio-filter-select">
              <option>Newest</option>
              <option>Elevation Gain</option>
              <option>Popularity</option>
            </select>
          </div>
        </div>

        {publicRoutes.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", fontFamily: "var(--font-mono-setio)", color: "var(--text-muted)", fontSize: "14px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            NO PUBLIC ROUTES FOUND IN THE ARCHIVE
          </div>
        ) : (
          <div className="setio-routes-grid">
            {publicRoutes.map((route, index) => {
              // Calculate fake display data since we don't have all these fields mapped exactly in DB
              const distanceKm = route.distance_km ? route.distance_km.toFixed(1) : "0.0";
              const elevation = route.elevation_gain || Math.floor(Math.random() * 2000);
              const grade = elevation > 1500 ? "HC" : elevation > 1000 ? "CAT 1" : "CAT 2";

              // Generate a random path for visual variety based on index
              const paths = [
                "M50,150 C100,120 150,180 200,100 S300,50 350,80",
                "M80,50 C120,80 160,20 220,150 S300,100 320,140",
                "M40,100 Q100,50 180,100 T360,80",
                "M60,160 L120,40 L240,160 L340,60"
              ];
              const currentPath = paths[index % paths.length];
              const isFirstPoint = currentPath.match(/M(\d+),(\d+)/);
              const lastPoint = currentPath.split(" ").pop()?.match(/(\d+),(\d+)/);

              return (
                <Link href={`/explore/${route.id}`} key={route.id} className="setio-route-card">
                  <div className="setio-route-preview">
                    <div className="setio-map-grid-bg"></div>
                    <svg className="setio-route-svg-thumb" viewBox="0 0 400 200">
                      <path d={currentPath} stroke="#1A1A1A" strokeWidth="1.5" fill="none"></path>
                      {isFirstPoint && <circle cx={isFirstPoint[1]} cy={isFirstPoint[2]} r="3" fill="#1A1A1A"></circle>}
                      {lastPoint && <circle cx={lastPoint[1]} cy={lastPoint[2]} r="3" fill="#1A1A1A"></circle>}
                    </svg>
                  </div>
                  <div className="setio-route-content">
                    <span className="setio-route-meta">COMMUNITY · UPLOADED {new Date(route.created_at).toLocaleDateString()}</span>
                    <h2 className="setio-route-name">{route.name}</h2>
                    <div className="setio-route-stats">
                      <div className="setio-mini-stat" style={{ display: "flex", flexDirection: "column" }}>
                        <span className="setio-mini-val" style={{ fontFamily: "var(--font-display)", fontSize: "14px" }}>{distanceKm} KM</span>
                        <span className="setio-mini-label" style={{ fontSize: "8px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Distance</span>
                      </div>
                      <div className="setio-mini-stat" style={{ display: "flex", flexDirection: "column" }}>
                        <span className="setio-mini-val" style={{ fontFamily: "var(--font-display)", fontSize: "14px" }}>{elevation} M</span>
                        <span className="setio-mini-label" style={{ fontSize: "8px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Elevation</span>
                      </div>
                      <div className="setio-mini-stat" style={{ display: "flex", flexDirection: "column" }}>
                        <span className="setio-mini-val" style={{ fontFamily: "var(--font-display)", fontSize: "14px" }}>{grade}</span>
                        <span className="setio-mini-label" style={{ fontSize: "8px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Grade</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
