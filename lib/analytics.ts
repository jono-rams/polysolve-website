import {
  getStoredHeroVariant,
  HERO_EXPERIMENT_STORAGE_KEY,
  type HeroVariant,
} from "@/lib/ab-testing";
import { HERO_EXPERIMENT_ID } from "@/lib/site-config";

const EXPOSURE_SESSION_KEY = `${HERO_EXPERIMENT_STORAGE_KEY}_exposed`;
const MAX_GTAG_RETRIES = 10;
const GTAG_RETRY_MS = 250;

/**
 * Executes a callback once `window.gtag` is available, retrying briefly while
 * the afterInteractive Google Analytics script finishes loading.
 */
function withGtag(callback: () => void, attempt = 0): void {
  if (typeof window === "undefined") return;

  if (typeof window.gtag === "function") {
    callback();
    return;
  }

  if (attempt < MAX_GTAG_RETRIES) {
    window.setTimeout(() => withGtag(callback, attempt + 1), GTAG_RETRY_MS);
  }
}

/**
 * Dispatches a custom GA4 event with optional parameters.
 */
export function sendGtagEvent(
  eventName: string,
  params: Record<string, unknown> = {}
): void {
  withGtag(() => {
    window.gtag("event", eventName, params);
  });
}

/**
 * Updates GA4 user properties for experiment segmentation.
 */
export function setGtagUserProperties(props: Record<string, unknown>): void {
  withGtag(() => {
    window.gtag("set", "user_properties", props);
  });
}

/**
 * Records a hero experiment exposure once per browser session. Skips tracking
 * when the variant is forced via `?hero=` query parameter.
 */
export function trackHeroExposure(variant: HeroVariant, isForced: boolean): void {
  if (typeof window === "undefined" || isForced) return;

  const sessionFlag = `${EXPOSURE_SESSION_KEY}_${variant}`;
  try {
    if (window.sessionStorage.getItem(sessionFlag) === "1") {
      return;
    }
    window.sessionStorage.setItem(sessionFlag, "1");
  } catch {
    // Proceed without sessionStorage deduplication if unavailable
  }

  setGtagUserProperties({ hero_variant: variant });
  sendGtagEvent("hero_experiment_exposure", {
    experiment_name: HERO_EXPERIMENT_ID,
    hero_variant: variant,
  });
}

/**
 * Tracks a meaningful interaction inside the active hero stage variant.
 */
export function trackHeroInteraction(
  variant: HeroVariant,
  action: string,
  detail?: string
): void {
  sendGtagEvent("hero_interaction", {
    experiment_name: HERO_EXPERIMENT_ID,
    hero_variant: variant,
    action,
    ...(detail ? { detail } : {}),
  });
}

/**
 * Tracks clicks on primary hero CTAs or the pip install copy control.
 */
export function trackHeroCtaClick(variant: HeroVariant, target: string): void {
  sendGtagEvent("hero_cta_click", {
    experiment_name: HERO_EXPERIMENT_ID,
    hero_variant: variant,
    target,
  });
}

/**
 * Tracks clicks on the Gumroad donate link across header and footer placements.
 */
export function trackDonateClick(location: "header" | "footer"): void {
  sendGtagEvent("donate_click", {
    location,
    experiment_name: HERO_EXPERIMENT_ID,
    hero_variant: getStoredHeroVariant() ?? "unassigned",
  });
}

/**
 * Tracks solver calculations on `/demo` attributed to the assigned hero variant.
 */
export function trackDemoCalculation(operation: string): void {
  sendGtagEvent("demo_calculation_run", {
    operation,
    experiment_name: HERO_EXPERIMENT_ID,
    hero_variant: getStoredHeroVariant() ?? "unassigned",
  });
}
