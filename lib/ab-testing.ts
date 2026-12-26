export const HERO_VARIANTS = ["code", "stability", "mini_solver"] as const;

export type HeroVariant = (typeof HERO_VARIANTS)[number];

export const HERO_EXPERIMENT_STORAGE_KEY = "polysolve_ab_hero_v1";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

/**
 * Type guard verifying whether a string is a valid hero experiment variant.
 */
export function isHeroVariant(value: string | null | undefined): value is HeroVariant {
  if (!value) return false;
  return (HERO_VARIANTS as readonly string[]).includes(value);
}

/**
 * Reads the persisted hero experiment variant from cookie or localStorage.
 */
export function getStoredHeroVariant(): HeroVariant | null {
  if (typeof window === "undefined") return null;

  try {
    const cookieMatch = document.cookie
      .split(";")
      .map((entry) => entry.trim())
      .find((entry) => entry.startsWith(`${HERO_EXPERIMENT_STORAGE_KEY}=`));
    if (cookieMatch) {
      const value = decodeURIComponent(cookieMatch.split("=")[1] ?? "");
      if (isHeroVariant(value)) return value;
    }
  } catch {
    // Ignore cookie read errors in restricted contexts
  }

  try {
    const stored = window.localStorage.getItem(HERO_EXPERIMENT_STORAGE_KEY);
    if (isHeroVariant(stored)) return stored;
  } catch {
    // Ignore storage read errors in restricted contexts
  }

  return null;
}

/**
 * Persists the assigned hero variant in both localStorage and a 30-day cookie.
 */
function persistHeroVariant(variant: HeroVariant): void {
  try {
    window.localStorage.setItem(HERO_EXPERIMENT_STORAGE_KEY, variant);
  } catch {
    // Ignore storage write errors
  }

  try {
    document.cookie = `${HERO_EXPERIMENT_STORAGE_KEY}=${encodeURIComponent(variant)}; max-age=${COOKIE_MAX_AGE_SECONDS}; path=/; SameSite=Lax`;
  } catch {
    // Ignore cookie write errors
  }
}

/**
 * Resolves the hero variant for the current visitor. Supports QA overrides via
 * `?hero=code|stability|mini_solver` without overwriting the stored assignment.
 */
export function resolveHeroVariant(): {
  variant: HeroVariant;
  isForced: boolean;
} {
  if (typeof window === "undefined") {
    return { variant: "code", isForced: false };
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get("hero");
    if (isHeroVariant(forced)) {
      return { variant: forced, isForced: true };
    }
  } catch {
    // Ignore URL parsing errors
  }

  const stored = getStoredHeroVariant();
  if (stored) {
    return { variant: stored, isForced: false };
  }

  const randomIndex = Math.floor(Math.random() * HERO_VARIANTS.length);
  const assigned = HERO_VARIANTS[randomIndex] ?? "code";
  persistHeroVariant(assigned);
  return { variant: assigned, isForced: false };
}
