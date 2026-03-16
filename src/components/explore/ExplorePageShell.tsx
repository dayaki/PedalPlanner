"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import ExploreFilters from "@/components/explore/ExploreFilters";
import type {
  DifficultyFilter,
  DistanceFilter,
  ExploreSort,
  NigeriaStateOption,
} from "@/lib/route-classification";

interface ExplorePageShellProps {
  regionOptions: NigeriaStateOption[];
  region: string;
  difficulty: DifficultyFilter;
  distance: DistanceFilter;
  sort: ExploreSort;
  hasPublicRoutes: boolean;
  hasActiveFilters: boolean;
  resultCount: number;
  children: ReactNode;
}

const EMPTY_STATE_STYLE = {
  textAlign: "center" as const,
  padding: "80px 0",
  fontFamily: "var(--font-mono-setio)",
  color: "var(--text-muted)",
  fontSize: "14px",
  textTransform: "uppercase" as const,
  letterSpacing: "0.1em",
};

export default function ExplorePageShell({
  regionOptions,
  region,
  difficulty,
  distance,
  sort,
  hasPublicRoutes,
  hasActiveFilters,
  resultCount,
  children,
}: ExplorePageShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === "all" || (key === "sort" && value === "newest")) {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    const query = params.toString();

    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  };

  return (
    <>
      <ExploreFilters
        regionOptions={regionOptions}
        region={region}
        difficulty={difficulty}
        distance={distance}
        sort={sort}
        isPending={isPending}
        onFilterChange={updateFilter}
      />

      {isPending ? (
        <div style={EMPTY_STATE_STYLE}>Refreshing route lineup...</div>
      ) : !hasPublicRoutes ? (
        <div style={EMPTY_STATE_STYLE}>NO PUBLIC ROUTES FOUND IN THE ARCHIVE</div>
      ) : resultCount === 0 ? (
        <div style={EMPTY_STATE_STYLE}>
          <div>NO ROUTES MATCH THE CURRENT FILTERS</div>
          {hasActiveFilters && (
            <Link href="/explore" className="setio-filter-reset">
              Clear Filters
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="setio-filter-summary">
            <span className="setio-filter-meta">
              {resultCount} route{resultCount === 1 ? "" : "s"} shown
            </span>
            {hasActiveFilters && (
              <Link href="/explore" className="setio-filter-reset">
                Clear Filters
              </Link>
            )}
          </div>
          {children}
        </>
      )}
    </>
  );
}
