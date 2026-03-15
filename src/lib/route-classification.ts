export type ClimbCategorySlug = "hc" | "cat1" | "cat2" | "cat3" | "cat4";
export type DifficultyFilter = "all" | ClimbCategorySlug;
export type DistanceBucketSlug = "short" | "medium" | "long" | "epic";
export type DistanceFilter = "all" | DistanceBucketSlug;
export type ExploreSort = "newest" | "elevation" | "distance";

export type NigeriaStateOption = {
  label: string;
  slug: string;
  aliases?: string[];
};

type Option<T extends string> = {
  label: string;
  value: T;
};

export const NIGERIAN_STATE_OPTIONS: NigeriaStateOption[] = [
  { label: "Abia", slug: "abia" },
  { label: "Adamawa", slug: "adamawa" },
  { label: "Akwa Ibom", slug: "akwa-ibom" },
  { label: "Anambra", slug: "anambra" },
  { label: "Bauchi", slug: "bauchi" },
  { label: "Bayelsa", slug: "bayelsa" },
  { label: "Benue", slug: "benue" },
  { label: "Borno", slug: "borno" },
  { label: "Cross River", slug: "cross-river" },
  { label: "Delta", slug: "delta" },
  { label: "Ebonyi", slug: "ebonyi" },
  { label: "Edo", slug: "edo" },
  { label: "Ekiti", slug: "ekiti" },
  { label: "Enugu", slug: "enugu" },
  {
    label: "FCT Abuja",
    slug: "fct-abuja",
    aliases: [
      "abuja",
      "fct",
      "f.c.t",
      "federal capital territory",
      "federal capital territory abuja",
      "abuja fct",
    ],
  },
  { label: "Gombe", slug: "gombe" },
  { label: "Imo", slug: "imo" },
  { label: "Jigawa", slug: "jigawa" },
  { label: "Kaduna", slug: "kaduna" },
  { label: "Kano", slug: "kano" },
  { label: "Katsina", slug: "katsina" },
  { label: "Kebbi", slug: "kebbi" },
  { label: "Kogi", slug: "kogi" },
  { label: "Kwara", slug: "kwara" },
  { label: "Lagos", slug: "lagos" },
  { label: "Nasarawa", slug: "nasarawa" },
  { label: "Niger", slug: "niger" },
  { label: "Ogun", slug: "ogun" },
  { label: "Ondo", slug: "ondo" },
  { label: "Osun", slug: "osun" },
  { label: "Oyo", slug: "oyo" },
  { label: "Plateau", slug: "plateau" },
  { label: "Rivers", slug: "rivers" },
  { label: "Sokoto", slug: "sokoto" },
  { label: "Taraba", slug: "taraba" },
  { label: "Yobe", slug: "yobe" },
  { label: "Zamfara", slug: "zamfara" },
];

export const DIFFICULTY_OPTIONS: Option<DifficultyFilter>[] = [
  { label: "All Classifications", value: "all" },
  { label: "HC", value: "hc" },
  { label: "Category 1", value: "cat1" },
  { label: "Category 2", value: "cat2" },
  { label: "Category 3", value: "cat3" },
  { label: "Category 4", value: "cat4" },
];

export const DISTANCE_OPTIONS: Option<DistanceFilter>[] = [
  { label: "All Distances", value: "all" },
  { label: "Short (<30km)", value: "short" },
  { label: "Medium (30-60km)", value: "medium" },
  { label: "Long (60-100km)", value: "long" },
  { label: "Epic (100km+)", value: "epic" },
];

export const SORT_OPTIONS: Option<ExploreSort>[] = [
  { label: "Newest", value: "newest" },
  { label: "Elevation Gain", value: "elevation" },
  { label: "Distance", value: "distance" },
];

const difficultyValues = new Set<DifficultyFilter>(
  DIFFICULTY_OPTIONS.map((option) => option.value),
);
const distanceValues = new Set<DistanceFilter>(
  DISTANCE_OPTIONS.map((option) => option.value),
);
const sortValues = new Set<ExploreSort>(
  SORT_OPTIONS.map((option) => option.value),
);

function compactWhitespace(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function slugify(value: string) {
  return compactWhitespace(value).replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
}

const stateLookup = new Map(
  NIGERIAN_STATE_OPTIONS.flatMap((option) => {
    const names = [option.label, option.slug, ...(option.aliases ?? [])];
    return names.map((name) => [compactWhitespace(name), option] as const);
  }),
);

export function normalizeNigeriaState(value: string | null | undefined) {
  if (!value) return null;

  const compact = compactWhitespace(value);
  return stateLookup.get(compact) ?? stateLookup.get(slugify(value)) ?? null;
}

export function getNigeriaStateSlug(value: string | null | undefined) {
  return normalizeNigeriaState(value)?.slug ?? null;
}

export function getNigeriaStateLabel(value: string | null | undefined) {
  return normalizeNigeriaState(value)?.label ?? null;
}

export function getClimbCategory(
  distanceKm: number | null,
  elevationGain: number | null,
): ClimbCategorySlug {
  if (!distanceKm || distanceKm <= 0 || !elevationGain || elevationGain <= 0) {
    return "cat4";
  }

  const averageGradient = elevationGain / (distanceKm * 1000);

  if (elevationGain >= 1400 || (elevationGain >= 1000 && averageGradient >= 0.06)) {
    return "hc";
  }

  if (elevationGain >= 900 || (elevationGain >= 700 && averageGradient >= 0.055)) {
    return "cat1";
  }

  if (elevationGain >= 600 || (elevationGain >= 450 && averageGradient >= 0.05)) {
    return "cat2";
  }

  if (elevationGain >= 300 || (elevationGain >= 200 && averageGradient >= 0.04)) {
    return "cat3";
  }

  return "cat4";
}

export function getClimbCategoryLabel(category: ClimbCategorySlug) {
  switch (category) {
    case "hc":
      return "HC";
    case "cat1":
      return "CAT 1";
    case "cat2":
      return "CAT 2";
    case "cat3":
      return "CAT 3";
    case "cat4":
      return "CAT 4";
  }
}

export function getDistanceBucket(
  distanceKm: number | null,
): DistanceBucketSlug | null {
  if (distanceKm == null || distanceKm < 0) return null;
  if (distanceKm < 30) return "short";
  if (distanceKm < 60) return "medium";
  if (distanceKm < 100) return "long";
  return "epic";
}

export function matchesDistanceFilter(
  distanceKm: number | null,
  filter: DistanceFilter,
) {
  if (filter === "all") return true;
  return getDistanceBucket(distanceKm) === filter;
}

export function parseDifficultyFilter(
  value: string | string[] | undefined,
): DifficultyFilter {
  const candidate = Array.isArray(value) ? value[0] : value;
  return difficultyValues.has(candidate as DifficultyFilter)
    ? (candidate as DifficultyFilter)
    : "all";
}

export function parseDistanceFilter(
  value: string | string[] | undefined,
): DistanceFilter {
  const candidate = Array.isArray(value) ? value[0] : value;
  return distanceValues.has(candidate as DistanceFilter)
    ? (candidate as DistanceFilter)
    : "all";
}

export function parseSortFilter(
  value: string | string[] | undefined,
): ExploreSort {
  const candidate = Array.isArray(value) ? value[0] : value;
  return sortValues.has(candidate as ExploreSort)
    ? (candidate as ExploreSort)
    : "newest";
}

export function parseRegionFilter(
  value: string | string[] | undefined,
  allowedRegions?: string[],
) {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || candidate === "all") return "all";

  const allowed = allowedRegions ?? NIGERIAN_STATE_OPTIONS.map((option) => option.slug);
  return allowed.includes(candidate)
    ? candidate
    : "all";
}
