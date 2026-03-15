"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import {
  DIFFICULTY_OPTIONS,
  DISTANCE_OPTIONS,
  SORT_OPTIONS,
  type DifficultyFilter,
  type DistanceFilter,
  type ExploreSort,
  type NigeriaStateOption,
} from "@/lib/route-classification";

interface ExploreFiltersProps {
  regionOptions: NigeriaStateOption[];
  region: string;
  difficulty: DifficultyFilter;
  distance: DistanceFilter;
  sort: ExploreSort;
  resultCount: number;
}

export default function ExploreFilters({
  regionOptions,
  region,
  difficulty,
  distance,
  sort,
  resultCount,
}: ExploreFiltersProps) {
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
    <div className="setio-filter-bar">
      <div className="setio-filter-group">
        <div className="setio-filter-item">
          <span className="setio-filter-label">Region</span>
          <select
            className="setio-filter-select"
            value={region}
            onChange={(event) => updateFilter("region", event.target.value)}
          >
            <option value="all">All Nigeria</option>
            {regionOptions.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="setio-filter-item">
          <span className="setio-filter-label">Difficulty</span>
          <select
            className="setio-filter-select"
            value={difficulty}
            onChange={(event) => updateFilter("difficulty", event.target.value)}
          >
            {DIFFICULTY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="setio-filter-item">
          <span className="setio-filter-label">Distance</span>
          <select
            className="setio-filter-select"
            value={distance}
            onChange={(event) => updateFilter("distance", event.target.value)}
          >
            {DISTANCE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        className="setio-filter-item"
        style={{ alignItems: "flex-end", textAlign: "right" }}
      >
        <span className="setio-filter-label">Sort By</span>
        <select
          className="setio-filter-select"
          value={sort}
          onChange={(event) => updateFilter("sort", event.target.value)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="setio-filter-meta">
          {isPending ? "Updating..." : `${resultCount} route${resultCount === 1 ? "" : "s"} shown`}
        </span>
        <Link href={pathname} className="setio-filter-reset">
          Clear Filters
        </Link>
      </div>
    </div>
  );
}
