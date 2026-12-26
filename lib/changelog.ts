import { isDocsVersion, type DocsVersion } from "@/lib/docs-versions";

export type ChangelogCategory =
  | "Breaking"
  | "Added"
  | "Changed"
  | "Fixed"
  | "Performance"
  | "Docs";

export type ChangelogItem = {
  category?: ChangelogCategory;
  text: string;
};

export type ChangelogEntry = {
  version: string;
  tag: string;
  date: string;
  commitSha?: string;
  summary: string;
  items: ChangelogItem[];
  isMajorOrMinor: boolean;
  isCompactPatch?: boolean;
  docsVersion?: DocsVersion;
  pypiUrl: string;
  giteaUrl: string;
};

export type ChangelogResult = {
  entries: ChangelogEntry[];
  source: "gitea" | "fallback";
};

type GiteaRelease = {
  tag_name?: string;
  name?: string;
  body?: string;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string;
  created_at?: string;
  html_url?: string;
};

const GITEA_RELEASES_API =
  "https://gitea.jono-rams.work/api/v1/repos/jono/PolySolve/releases?limit=50";

const GITEA_RELEASES_WEB =
  "https://gitea.jono-rams.work/jono/PolySolve/releases/tag";

const PYPI_PROJECT_URL = "https://pypi.org/project/polysolve";

function makeEntry(
  version: string,
  date: string,
  commitSha: string,
  summary: string,
  items: ChangelogItem[],
  options?: { isCompactPatch?: boolean }
): ChangelogEntry {
  const tag = `v${version}`;
  const patchPart = version.split(".")[2] ?? "0";
  return {
    version,
    tag,
    date,
    commitSha,
    summary,
    items,
    isMajorOrMinor: patchPart === "0",
    isCompactPatch: options?.isCompactPatch ?? false,
    docsVersion: isDocsVersion(tag) ? tag : undefined,
    pypiUrl: `${PYPI_PROJECT_URL}/${version}/`,
    giteaUrl: `${GITEA_RELEASES_WEB}/${tag}`,
  };
}

/**
 * Curated fallback changelog entries matching the 21 PyPI releases (v0.1.0 to v0.8.1).
 * Used when the Gitea API is unreachable and to enrich matching Gitea releases with
 * exact PyPI dates, structured categories, and compact patch flags.
 */
export const FALLBACK_CHANGELOG: readonly ChangelogEntry[] = [
  makeEntry(
    "0.8.1",
    "2026-09-30",
    "8468e78bcf",
    "Updated the optional CUDA 12 dependency specification.",
    [
      {
        category: "Changed",
        text: "Updated the `cuda12` optional dependency from `cupy-cuda12x` to `cupy-cuda12x[ctk]` in `pyproject.toml`.",
      },
    ]
  ),
  makeEntry(
    "0.8.0",
    "2026-09-26",
    "2fa219f860",
    "Migrated to the modern NumPy polynomial API, added symbolic integration, and dropped Python 3.8 and 3.9.",
    [
      {
        category: "Breaking",
        text: "Dropped support for Python 3.8 and 3.9 and bumped minimum dependencies to `numpy>=2.0` and `numba>=0.60`.",
      },
      {
        category: "Changed",
        text: "Migrated polynomial calculus and arithmetic to `numpy.polynomial.Polynomial`.",
      },
      {
        category: "Added",
        text: "Added `Function.integral(constant_of_integration=0.0)` for symbolic polynomial integration.",
      },
      {
        category: "Fixed",
        text: "Fixed a `TypeError` in `quadratic_solve()` for complex coefficients (`b.real >= 0`) and updated its return type hint to `np.ndarray`.",
      },
    ]
  ),
  makeEntry(
    "0.7.1",
    "2026-09-26",
    "299f354b59",
    "Expanded Python version metadata and CI coverage to include Python 3.13 and 3.14.",
    [
      {
        category: "Changed",
        text: "Added Python 3.13 and 3.14 support metadata in `pyproject.toml` and automated CI testing for Python 3.14 (no library code changes).",
      },
    ]
  ),
  makeEntry(
    "0.7.0",
    "2026-01-31",
    "b6b30008a6",
    "Added full complex root finding, dynamic CUDA shared memory kernels, and relative mutation.",
    [
      {
        category: "Added",
        text: "Added complex root finding (`get_roots()` / `find_complex`).",
      },
      {
        category: "Performance",
        text: "Added dynamic CUDA shared memory kernels with automatic fallback to global memory when shared memory limits are exceeded.",
      },
      {
        category: "Added",
        text: "Added complex root support in `quadratic_solve()` and direct coefficient injection in `Function.__init__`.",
      },
      {
        category: "Changed",
        text: "Implemented relative mutation and standardized root outputs as NumPy arrays.",
      },
      {
        category: "Breaking",
        text: "Removed `min_range` and `max_range` in favor of automatic Cauchy's bound (with deprecation warning).",
      },
      {
        category: "Docs",
        text: "Added the Complex Technical Paper (`PolySolve_Complex_Technical_Paper.pdf`).",
      },
    ]
  ),
  makeEntry(
    "0.6.3",
    "2025-11-05",
    "1aa2e8875a",
    "Enabled automatic Cauchy's bound range detection by default.",
    [
      {
        category: "Changed",
        text: "Changed default `min_range` and `max_range` values to `0.0` so automatic Cauchy's bound is used by default.",
      },
    ]
  ),
  makeEntry(
    "0.6.2",
    "2025-11-02",
    "94723dcb88",
    "Added polynomial equality comparison and stabilized quadratic root solving.",
    [
      {
        category: "Added",
        text: "Added `Function.__eq__` (`==`) for comparing two `Function` objects by their coefficients.",
      },
      {
        category: "Fixed",
        text: "Replaced the standard quadratic formula in `quadratic_solve()` with a numerically stable formulation to avoid catastrophic cancellation.",
      },
    ]
  ),
  makeEntry(
    "0.6.1",
    "2025-10-31",
    "f4c5d245e4",
    "Added root precision warning and fixed derivatives of constant polynomials.",
    [
      {
        category: "Added",
        text: "Added a warning for `root_precision` configuration.",
      },
      {
        category: "Fixed",
        text: "Fixed `derivative()` of a constant returning `0` instead of raising an error.",
      },
    ]
  ),
  makeEntry(
    "0.6.0",
    "2025-10-30",
    "9d967210fa",
    "Overhauled CPU performance with Numba JIT and added Blend Crossover (BLX-alpha).",
    [
      {
        category: "Performance",
        text: "Replaced `np.polyval` with parallel Numba JIT evaluation (`_calculate_ranks_numba`), switched `np.argsort` to O(N) `np.argpartition`, and added `numba` as a core dependency.",
      },
      {
        category: "Added",
        text: "Implemented Blend Crossover (BLX-alpha) and hybrid selection (top X% for crossover, 100% for mutation) to preserve root niches.",
      },
      {
        category: "Added",
        text: "Added `selection_percentile` and `blend_alpha` to `GA_Options`.",
      },
    ]
  ),
  makeEntry(
    "0.5.1",
    "2025-10-28",
    "1318006959",
    "Fixed a typo in the built-in quadratic solver demonstration.",
    [
      {
        category: "Fixed",
        text: "Fixed a typo in the `quadratic_solve` demonstration in `__main__`.",
      },
    ]
  ),
  makeEntry(
    "0.5.0",
    "2025-10-27",
    "4e46c11f83",
    "Switched to quality-threshold filtering and precision-based root clustering.",
    [
      {
        category: "Fixed",
        text: "Replaced top-N root selection with quality-threshold filtering and precision-based clustering so all distinct roots are returned.",
      },
      {
        category: "Added",
        text: "Added `root_precision` (default `5`) to `GA_Options`.",
      },
    ]
  ),
  makeEntry(
    "0.4.2",
    "2025-10-27",
    "962eab5af7",
    "Added automatic root search bounds using Cauchy's theorem.",
    [
      {
        category: "Added",
        text: "Implemented Cauchy's bound for automatic root search range detection while keeping manual range overrides available.",
      },
    ]
  ),
  makeEntry(
    "0.4.1",
    "2025-10-27",
    "7c75000637",
    "Silenced benign divide-by-zero warnings in the NumPy solver.",
    [
      {
        category: "Fixed",
        text: "Suppressed harmless `RuntimeWarning: divide by zero` in `_solve_x_numpy` when exact roots are encountered.",
      },
    ]
  ),
  makeEntry(
    "0.4.0",
    "2025-10-27",
    "c3b3513e79",
    "Re-implemented the genetic algorithm strategy and refactored `quadratic_solve`.",
    [
      {
        category: "Changed",
        text: "Re-implemented the CPU and CUDA genetic algorithm using Elitism, Crossover, and Mutation.",
      },
      {
        category: "Breaking",
        text: "Updated `GA_Options`: renamed `mutation_percentage` to `mutation_strength`, added `elite_ratio`, `crossover_ratio`, and `mutation_ratio`, and added `__post_init__` validation.",
      },
      {
        category: "Breaking",
        text: "Refactored `quadratic_solve` from a standalone function into `Function.quadratic_solve()`.",
      },
    ]
  ),
  makeEntry(
    "0.3.2",
    "2025-06-19",
    "6596c2df99",
    "Updated project URLs in `pyproject.toml` and fixed a typo.",
    [
      {
        category: "Docs",
        text: "Updated project URLs in `pyproject.toml` and fixed a typo.",
      },
    ],
    { isCompactPatch: true }
  ),
  makeEntry(
    "0.3.1",
    "2025-06-19",
    "ee18cc9e59",
    "Added PolySolve branding and logo assets.",
    [
      {
        category: "Added",
        text: "Added PolySolve branding and logo assets.",
      },
    ]
  ),
  makeEntry(
    "0.3.0",
    "2025-06-18",
    "ce464cffd4",
    "Added floating-point coefficient support and dynamic CUDA kernel selection.",
    [
      {
        category: "Added",
        text: "Added support for floating-point polynomial coefficients and dynamic coefficient `dtype` / CUDA kernel selection.",
      },
    ]
  ),
  makeEntry(
    "0.2.2",
    "2025-06-18",
    "c94d08498d",
    "Updated README to document `Function * Function` multiplication.",
    [
      {
        category: "Docs",
        text: "Updated README to document `Function * Function` multiplication.",
      },
    ],
    { isCompactPatch: true }
  ),
  makeEntry(
    "0.2.1",
    "2025-06-17",
    "3aad9ef",
    "README and `pyproject.toml` metadata patch.",
    [
      {
        category: "Docs",
        text: "README and `pyproject.toml` metadata patch.",
      },
    ],
    { isCompactPatch: true }
  ),
  makeEntry(
    "0.2.0",
    "2025-06-17",
    "7927845",
    "Added polynomial multiplication, `nth_derivative()`, and `degree` alias.",
    [
      {
        category: "Added",
        text: "Added `Function * Function` multiplication and `nth_derivative()`.",
      },
      {
        category: "Added",
        text: "Added `degree` property alias for `largest_exponent`.",
      },
      {
        category: "Changed",
        text: "Renamed `differential()` to `derivative()`.",
      },
      {
        category: "Fixed",
        text: "Fixed multiplying by `0` to return a zero `Function`.",
      },
    ]
  ),
  makeEntry(
    "0.1.1",
    "2025-06-17",
    "83f565c08c",
    "Updated `CONTRIBUTING.md` and `pyproject.toml` metadata for GitHub.",
    [
      {
        category: "Docs",
        text: "Updated `CONTRIBUTING.md` and `pyproject.toml` metadata for GitHub.",
      },
    ],
    { isCompactPatch: true }
  ),
  makeEntry(
    "0.1.0",
    "2025-06-16",
    "593a9de9e0",
    "Initial release of PolySolve on PyPI.",
    [
      {
        category: "Added",
        text: "Initial release of `polysolve` with the `Function` class, genetic algorithm root solver (CPU + CUDA 12), `quadratic_solve`, and automated PyPI publishing.",
      },
    ]
  ),
];

function parseSemver(version: string): [number, number, number] {
  const parts = version.replace(/^v/, "").split(".").map((n) => Number.parseInt(n, 10));
  return [
    Number.isFinite(parts[0]) ? parts[0] : 0,
    Number.isFinite(parts[1]) ? parts[1] : 0,
    Number.isFinite(parts[2]) ? parts[2] : 0,
  ];
}

function compareSemverDesc(a: ChangelogEntry, b: ChangelogEntry): number {
  const av = parseSemver(a.version);
  const bv = parseSemver(b.version);
  for (let i = 0; i < 3; i += 1) {
    if (av[i] !== bv[i]) return bv[i] - av[i];
  }
  return 0;
}

function parseReleaseBody(body: string): ChangelogItem[] {
  const items: ChangelogItem[] = [];
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const stripped = line.replace(/^[-*]\s+/, "");
    const breakingMatch = stripped.match(/^\*\*Breaking:?\*\*\s*(.+)$/i);
    if (breakingMatch) {
      items.push({ category: "Breaking", text: breakingMatch[1].trim() });
      continue;
    }
    items.push({ text: stripped });
  }
  return items;
}

function parseReleaseToEntry(release: GiteaRelease): ChangelogEntry | null {
  if (release.draft) return null;
  const rawTag = release.tag_name?.trim();
  if (!rawTag) return null;
  const version = rawTag.replace(/^v/, "");
  const tag = rawTag.startsWith("v") ? rawTag : `v${rawTag}`;
  const rawDate = release.published_at || release.created_at || "";
  const date = rawDate ? rawDate.slice(0, 10) : "Unknown";
  const items = parseReleaseBody(release.body ?? "");
  const patchPart = version.split(".")[2] ?? "0";
  const summary =
    items[0]?.text.replace(/`/g, "") || `Release ${tag} of PolySolve.`;

  return {
    version,
    tag,
    date,
    summary,
    items: items.length > 0 ? items : [{ text: `Release ${tag}.` }],
    isMajorOrMinor: patchPart === "0",
    docsVersion: isDocsVersion(tag) ? tag : undefined,
    pypiUrl: `${PYPI_PROJECT_URL}/${version}/`,
    giteaUrl: release.html_url || `${GITEA_RELEASES_WEB}/${tag}`,
  };
}

/**
 * Fetches releases live from the Gitea Releases API with ISR caching (1 hour),
 * enriching known releases with structured fallback metadata and automatically
 * surfacing any newer releases created on Gitea. Falls back cleanly to
 * `FALLBACK_CHANGELOG` if the network request fails.
 */
export async function getChangelogEntries(): Promise<ChangelogResult> {
  const fallbackByTag = new Map<string, ChangelogEntry>(
    FALLBACK_CHANGELOG.map((entry) => [entry.tag, entry])
  );

  try {
    const response = await fetch(GITEA_RELEASES_API, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      return { entries: [...FALLBACK_CHANGELOG], source: "fallback" };
    }

    const data: unknown = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      return { entries: [...FALLBACK_CHANGELOG], source: "fallback" };
    }

    const merged = new Map<string, ChangelogEntry>(fallbackByTag);

    for (const raw of data as GiteaRelease[]) {
      if (raw.draft || !raw.tag_name) continue;
      const normalizedTag = raw.tag_name.startsWith("v")
        ? raw.tag_name
        : `v${raw.tag_name}`;
      const existing = fallbackByTag.get(normalizedTag);
      if (existing) {
        merged.set(normalizedTag, {
          ...existing,
          giteaUrl: raw.html_url || existing.giteaUrl,
        });
      } else {
        const parsed = parseReleaseToEntry(raw);
        if (parsed) {
          merged.set(parsed.tag, parsed);
        }
      }
    }

    const entries = Array.from(merged.values()).sort(compareSemverDesc);
    return { entries, source: "gitea" };
  } catch {
    return { entries: [...FALLBACK_CHANGELOG], source: "fallback" };
  }
}
