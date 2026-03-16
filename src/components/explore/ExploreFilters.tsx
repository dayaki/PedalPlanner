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
  isPending: boolean;
  onFilterChange: (key: string, value: string) => void;
}

export default function ExploreFilters({
  regionOptions,
  region,
  difficulty,
  distance,
  sort,
  isPending,
  onFilterChange,
}: ExploreFiltersProps) {
  return (
    <div
      className={`setio-filter-bar${isPending ? " setio-filter-bar-pending" : ""}`}
      aria-busy={isPending}
    >
      <div className="setio-filter-group">
        <div className="setio-filter-item">
          <span className="setio-filter-label">Region</span>
          <select
            className="setio-filter-select"
            value={region}
            disabled={isPending}
            onChange={(event) => onFilterChange("region", event.target.value)}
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
            disabled={isPending}
            onChange={(event) =>
              onFilterChange("difficulty", event.target.value)
            }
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
            disabled={isPending}
            onChange={(event) => onFilterChange("distance", event.target.value)}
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
          disabled={isPending}
          onChange={(event) => onFilterChange("sort", event.target.value)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
