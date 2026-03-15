import { createClient } from "@/lib/supabase/server";
import type { CycleRoute } from "@/types/route";
import Link from "next/link";
import SetioNavbar from "@/components/layout/SetioNavbar";
import ExploreFilters from "@/components/explore/ExploreFilters";
import {
  NIGERIAN_STATE_OPTIONS,
  getClimbCategory,
  getClimbCategoryLabel,
  getNigeriaStateLabel,
  getNigeriaStateSlug,
  matchesDistanceFilter,
  parseDifficultyFilter,
  parseDistanceFilter,
  parseRegionFilter,
  parseSortFilter,
} from "@/lib/route-classification";

const ENABLED_EXPLORE_REGION_SLUGS = [
  "lagos",
  "ogun",
  "oyo",
  "osun",
  "ondo",
  "ekiti",
  "fct-abuja",
  "kaduna",
  "plateau",
] as const;

type ExplorePageProps = {
  searchParams?:
    | Promise<Record<string, string | string[] | undefined>>
    | Record<string, string | string[] | undefined>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const supabase = await createClient();
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const enabledRegionOptions = NIGERIAN_STATE_OPTIONS.filter((option) =>
    ENABLED_EXPLORE_REGION_SLUGS.includes(
      option.slug as (typeof ENABLED_EXPLORE_REGION_SLUGS)[number],
    ),
  );
  const region = parseRegionFilter(
    resolvedSearchParams.region,
    enabledRegionOptions.map((option) => option.slug),
  );
  const difficulty = parseDifficultyFilter(resolvedSearchParams.difficulty);
  const distance = parseDistanceFilter(resolvedSearchParams.distance);
  const sort = parseSortFilter(resolvedSearchParams.sort);

  const { data: routes } = await supabase
    .from("routes")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  const publicRoutes = (routes as CycleRoute[]) || [];
  const filteredRoutes = publicRoutes
    .map((route, index) => {
      const climbCategory = getClimbCategory(
        route.distance_km,
        route.elevation_gain,
      );
      const regionSlug = getNigeriaStateSlug(route.state);
      const regionLabel = getNigeriaStateLabel(route.state);
      const locationLabel = [route.city, regionLabel]
        .filter(Boolean)
        .join(", ");

      return {
        route,
        climbCategory,
        climbLabel: getClimbCategoryLabel(climbCategory),
        regionSlug,
        locationLabel,
        index,
      };
    })
    .filter((item) => {
      if (region !== "all" && item.regionSlug !== region) return false;
      if (difficulty !== "all" && item.climbCategory !== difficulty) return false;
      if (!matchesDistanceFilter(item.route.distance_km, distance)) return false;
      return true;
    })
    .sort((left, right) => {
      if (sort === "elevation") {
        return (
          (right.route.elevation_gain ?? -1) - (left.route.elevation_gain ?? -1) ||
          new Date(right.route.created_at).getTime() -
            new Date(left.route.created_at).getTime()
        );
      }

      if (sort === "distance") {
        return (
          (right.route.distance_km ?? -1) - (left.route.distance_km ?? -1) ||
          new Date(right.route.created_at).getTime() -
            new Date(left.route.created_at).getTime()
        );
      }

      return (
        new Date(right.route.created_at).getTime() -
          new Date(left.route.created_at).getTime() || left.index - right.index
      );
    });

  return (
    <div
      className="setio-landing"
      style={{ height: "100vh", overflowX: "hidden", position: "relative" }}
    >
      <SetioNavbar />

      <main className="setio-main-container">
        <h1 className="setio-page-title">Explore Routes</h1>
        <p className="setio-page-subtitle">
          CURATED SEGMENTS FROM THE COMMUNITY
        </p>

        <ExploreFilters
          regionOptions={enabledRegionOptions}
          region={region}
          difficulty={difficulty}
          distance={distance}
          sort={sort}
          resultCount={filteredRoutes.length}
        />

        {publicRoutes.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px 0",
              fontFamily: "var(--font-mono-setio)",
              color: "var(--text-muted)",
              fontSize: "14px",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            NO PUBLIC ROUTES FOUND IN THE ARCHIVE
          </div>
        ) : filteredRoutes.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px 0",
              fontFamily: "var(--font-mono-setio)",
              color: "var(--text-muted)",
              fontSize: "14px",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            NO ROUTES MATCH THE CURRENT FILTERS
          </div>
        ) : (
          <div className="setio-routes-grid">
            {filteredRoutes.map(({ route, climbLabel, locationLabel }, index) => {
                const distanceKm =
                  route.distance_km != null ? route.distance_km.toFixed(1) : "—";
                const elevation =
                  route.elevation_gain != null
                    ? Math.round(route.elevation_gain).toLocaleString("en-US")
                    : "—";

                const paths = [
                  "M50,150 C100,120 150,180 200,100 S300,50 350,80",
                  "M80,50 C120,80 160,20 220,150 S300,100 320,140",
                  "M40,100 Q100,50 180,100 T360,80",
                  "M60,160 L120,40 L240,160 L340,60",
                ];
                const currentPath = paths[index % paths.length];
                const isFirstPoint = currentPath.match(/M(\d+),(\d+)/);
                const lastPoint = currentPath
                  .split(" ")
                  .pop()
                  ?.match(/(\d+),(\d+)/);

                return (
                  <Link
                    href={`/explore/${route.id}`}
                    key={route.id}
                    className="setio-route-card"
                  >
                    <div className="setio-route-preview">
                      <div className="setio-map-grid-bg"></div>
                      <svg
                        className="setio-route-svg-thumb"
                        viewBox="0 0 400 200"
                      >
                        <path
                          d={currentPath}
                          stroke="#1A1A1A"
                          strokeWidth="1.5"
                          fill="none"
                        ></path>
                        {isFirstPoint && (
                          <circle
                            cx={isFirstPoint[1]}
                            cy={isFirstPoint[2]}
                            r="3"
                            fill="#1A1A1A"
                          ></circle>
                        )}
                        {lastPoint && (
                          <circle
                            cx={lastPoint[1]}
                            cy={lastPoint[2]}
                            r="3"
                            fill="#1A1A1A"
                          ></circle>
                        )}
                      </svg>
                    </div>
                    <div className="setio-route-content">
                      <span className="setio-route-meta">
                        COMMUNITY · UPLOADED{" "}
                        {new Date(route.created_at).toLocaleDateString()}
                      </span>
                      <h2 className="setio-route-name">{route.name}</h2>
                      {locationLabel && (
                        <span className="setio-route-meta-label">
                          {locationLabel}
                        </span>
                      )}
                      <div className="setio-route-stats">
                        <div
                          className="setio-mini-stat"
                          style={{ display: "flex", flexDirection: "column" }}
                        >
                          <span
                            className="setio-mini-val"
                            style={{
                              fontFamily: "var(--font-display)",
                              fontSize: "14px",
                            }}
                          >
                            {distanceKm} KM
                          </span>
                          <span
                            className="setio-mini-label"
                            style={{
                              fontSize: "8px",
                              color: "var(--text-muted)",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                            }}
                          >
                            Distance
                          </span>
                        </div>
                        <div
                          className="setio-mini-stat"
                          style={{ display: "flex", flexDirection: "column" }}
                        >
                          <span
                            className="setio-mini-val"
                            style={{
                              fontFamily: "var(--font-display)",
                              fontSize: "14px",
                            }}
                          >
                            {elevation} M
                          </span>
                          <span
                            className="setio-mini-label"
                            style={{
                              fontSize: "8px",
                              color: "var(--text-muted)",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                            }}
                          >
                            Elevation
                          </span>
                        </div>
                        <div
                          className="setio-mini-stat"
                          style={{ display: "flex", flexDirection: "column" }}
                        >
                          <span
                            className="setio-mini-val"
                            style={{
                              fontFamily: "var(--font-display)",
                              fontSize: "14px",
                            }}
                          >
                            {climbLabel}
                          </span>
                          <span
                            className="setio-mini-label"
                            style={{
                              fontSize: "8px",
                              color: "var(--text-muted)",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                            }}
                          >
                            Grade
                          </span>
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
