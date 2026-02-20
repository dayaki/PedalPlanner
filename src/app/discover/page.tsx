import { createClient } from "@/lib/supabase/server";
import type { CycleRoute } from "@/types/route";
import Link from "next/link";
import SetioNavbar from "@/components/layout/SetioNavbar";

export default async function DiscoverPage() {
    const supabase = await createClient();

    // Fetch public routes from Supabase
    const { data: routes } = await supabase
        .from("routes")
        .select("*")
        .eq("is_public", true)
        .order("created_at", { ascending: false });

    const publicRoutes = (routes as CycleRoute[]) || [];

    return (
        <div className="setio-landing" style={{ minHeight: "100vh", position: "relative" }}>
            <SetioNavbar />

            <main className="setio-discover-main" style={{ maxWidth: "1400px", margin: "0 auto", paddingLeft: "48px", paddingRight: "48px" }}>
                <h1 className="setio-page-title">Discover Routes</h1>
                <p className="setio-discover-page-desc">Select from curated legendary climbs and coastal sweeps.</p>

                <div className="setio-discover-filter-bar">
                    <div className="setio-filter-group">
                        <div className="setio-filter-item">
                            <span className="setio-filter-label">Region</span>
                            <select className="setio-discover-select">
                                <option>All Regions</option>
                                <option>Europe (Alps)</option>
                                <option>Europe (Pyrenees)</option>
                                <option>North America</option>
                            </select>
                        </div>
                        <div className="setio-filter-item">
                            <span className="setio-filter-label">Grade</span>
                            <select className="setio-discover-select">
                                <option>All Grades</option>
                                <option>HC - Hors Catégorie</option>
                                <option>Cat 1-2</option>
                            </select>
                        </div>
                        <div className="setio-filter-item">
                            <span className="setio-filter-label">Terrain</span>
                            <select className="setio-discover-select">
                                <option>All Terrains</option>
                                <option>Paved / Tarmac</option>
                                <option>Gravel / Mixed</option>
                            </select>
                        </div>
                    </div>
                    <div className="setio-filter-item" style={{ textAlign: "right" }}>
                        <span className="setio-filter-label">Showing</span>
                        <span className="setio-discover-meta-val">{publicRoutes.length} Route(s) Available</span>
                    </div>
                </div>

                {publicRoutes.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "80px 0", fontFamily: "var(--font-mono-setio)", color: "var(--text-muted)", fontSize: "14px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                        NO PUBLIC ROUTES FOUND IN THE ARCHIVE
                    </div>
                ) : (
                    <div className="setio-discover-grid">
                        {publicRoutes.map((route, index) => {
                            // Calculate fake display data since we don't have all these fields mapped exactly in DB
                            const distanceKm = route.distance_km ? route.distance_km.toFixed(1) : "0.0";
                            const elevation = route.elevation_gain || Math.floor(Math.random() * 2000);
                            const grade = elevation > 1500 ? "HC Grade" : elevation > 1000 ? "CAT 1" : "CAT 2";

                            // Generate a random path for visual variety based on index
                            const paths = [
                                "M20,80 Q60,20 100,50 T180,20",
                                "M10,50 C40,50 40,80 80,80 S140,20 190,50",
                                "M20,90 L40,70 L60,80 L100,20 L140,40 L180,10",
                                "M10,10 Q100,100 190,10",
                                "M30,30 C60,30 60,70 100,70 S140,30 170,30",
                                "M10,80 L190,20"
                            ];
                            const currentPath = paths[index % paths.length];

                            return (
                                <Link href={`/explore/${route.id}`} key={route.id} className="setio-discover-card">
                                    <div className="setio-discover-thumb">
                                        <div className="setio-map-grid-bg"></div>
                                        <svg className="setio-discover-path" viewBox="0 0 200 100">
                                            <path d={currentPath} stroke="var(--text-main)" strokeWidth="1.5" fill="none"></path>
                                        </svg>
                                        <span className="setio-discover-badge">{grade}</span>
                                    </div>
                                    <div className="setio-discover-info">
                                        <h3 className="setio-discover-name">{route.name}</h3>
                                        <div className="setio-discover-meta">
                                            <div className="setio-discover-meta-item" style={{ borderLeft: "none", paddingLeft: 0 }}>
                                                <span className="setio-discover-meta-val">{distanceKm} KM</span>
                                                <span className="setio-discover-meta-label">Distance</span>
                                            </div>
                                            <div className="setio-discover-meta-item">
                                                <span className="setio-discover-meta-val">{elevation} M</span>
                                                <span className="setio-discover-meta-label">Elevation</span>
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
