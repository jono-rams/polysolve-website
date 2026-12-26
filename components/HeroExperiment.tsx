"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InstallCommand,
  QuickStartStage,
} from "@/components/HomeInteractiveStages";
import { resolveHeroVariant, type HeroVariant } from "@/lib/ab-testing";
import {
  trackHeroCtaClick,
  trackHeroExposure,
  trackHeroInteraction,
} from "@/lib/analytics";

type BenchmarkPoint = {
  degree: number;
  numpyLogMae: number;
  polysolveLogMae: number;
  gpuSpeedup: string;
  cpuSeconds: string;
  gpuSeconds: string;
};

// Approximate readings from the published v0.7.0 benchmark plots in /public.
const BENCHMARK_POINTS: readonly BenchmarkPoint[] = [
  {
    degree: 5,
    numpyLogMae: -7.5,
    polysolveLogMae: -12,
    gpuSpeedup: "22x",
    cpuSeconds: "18s",
    gpuSeconds: "0.8s",
  },
  {
    degree: 10,
    numpyLogMae: 0.4,
    polysolveLogMae: -12,
    gpuSpeedup: "24x",
    cpuSeconds: "19s",
    gpuSeconds: "0.8s",
  },
  {
    degree: 20,
    numpyLogMae: -1.4,
    polysolveLogMae: -12,
    gpuSpeedup: "21x",
    cpuSeconds: "18s",
    gpuSeconds: "0.9s",
  },
  {
    degree: 40,
    numpyLogMae: 33.4,
    polysolveLogMae: -12,
    gpuSpeedup: "19x",
    cpuSeconds: "19s",
    gpuSeconds: "1.0s",
  },
  {
    degree: 60,
    numpyLogMae: 1.6,
    polysolveLogMae: -12,
    gpuSpeedup: "17x",
    cpuSeconds: "19s",
    gpuSeconds: "1.1s",
  },
  {
    degree: 80,
    numpyLogMae: 22.4,
    polysolveLogMae: -12,
    gpuSpeedup: "17x",
    cpuSeconds: "20s",
    gpuSeconds: "1.2s",
  },
  {
    degree: 100,
    numpyLogMae: 0.2,
    polysolveLogMae: -12,
    gpuSpeedup: "15x",
    cpuSeconds: "21s",
    gpuSeconds: "1.4s",
  },
];

const MINI_PRESETS = [
  { label: "Quadratic (2, -3, -5)", coeffs: "2, -3, -5", findComplex: false },
  { label: "Complex (x^2 + 1)", coeffs: "1, 0, 1", findComplex: true },
  { label: "Cubic (roots 1, 2, 3)", coeffs: "1, -6, 11, -6", findComplex: false },
  {
    label: "Quartic (roots -2, -1, 1, 2)",
    coeffs: "1, 0, -5, 0, 4",
    findComplex: false,
  },
] as const;

const MIN_LOG_MAE = -14;
const MAX_LOG_MAE = 36;

/**
 * Linearly interpolates benchmark data between recorded degree samples.
 */
function interpolateBenchmark(degree: number): BenchmarkPoint {
  const clamped = Math.max(5, Math.min(100, degree));
  for (let i = 0; i < BENCHMARK_POINTS.length - 1; i++) {
    const a = BENCHMARK_POINTS[i];
    const b = BENCHMARK_POINTS[i + 1];
    if (clamped >= a.degree && clamped <= b.degree) {
      const t = (clamped - a.degree) / (b.degree - a.degree);
      const nearest = t < 0.5 ? a : b;
      return {
        degree: clamped,
        numpyLogMae: a.numpyLogMae + (b.numpyLogMae - a.numpyLogMae) * t,
        polysolveLogMae: a.polysolveLogMae,
        gpuSpeedup: nearest.gpuSpeedup,
        cpuSeconds: nearest.cpuSeconds,
        gpuSeconds: nearest.gpuSeconds,
      };
    }
  }
  return BENCHMARK_POINTS[BENCHMARK_POINTS.length - 1];
}

/**
 * Formats a base-10 exponent into readable scientific error text.
 */
function formatLogError(logVal: number): string {
  const rounded = Math.round(logVal);
  if (rounded <= -12) return "< 1e-12";
  if (rounded === 0) return "~1";
  return `~10^${rounded}`;
}

/**
 * Converts a log10 MAE value into a clamped percentage bar width.
 */
function errorToPercent(logVal: number): number {
  const normalized = (logVal - MIN_LOG_MAE) / (MAX_LOG_MAE - MIN_LOG_MAE);
  return Math.max(4, Math.min(100, normalized * 100));
}

/**
 * Variant 2: Interactive degree scrubber comparing NumPy error spikes
 * against PolySolve's stable genetic algorithm roots.
 */
function StabilityComparisonStage() {
  const [degree, setDegree] = useState<number>(40);
  const current = useMemo(() => interpolateBenchmark(degree), [degree]);

  const width = 680;
  const height = 160;
  const padX = 28;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const toX = (d: number) => padX + ((d - 5) / 95) * innerW;
  const toY = (logMae: number) =>
    padY + (1 - (logMae - MIN_LOG_MAE) / (MAX_LOG_MAE - MIN_LOG_MAE)) * innerH;

  const numpyPath = BENCHMARK_POINTS.map(
    (p, idx) => `${idx === 0 ? "M" : "L"} ${toX(p.degree)} ${toY(p.numpyLogMae)}`
  ).join(" ");

  const polyPath = BENCHMARK_POINTS.map(
    (p, idx) =>
      `${idx === 0 ? "M" : "L"} ${toX(p.degree)} ${toY(p.polysolveLogMae)}`
  ).join(" ");

  const markerX = toX(degree);
  const numpyMarkerY = toY(current.numpyLogMae);
  const polyMarkerY = toY(current.polysolveLogMae);

  const handleDegreeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    setDegree(next);
    trackHeroInteraction("stability", "scrub_degree", String(next));
  };

  return (
    <div className="mx-auto w-full max-w-4xl rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <Label
            htmlFor="hero-degree-slider"
            className="whitespace-nowrap type-sm font-medium text-foreground"
          >
            Polynomial degree
          </Label>
          <input
            id="hero-degree-slider"
            type="range"
            min={5}
            max={100}
            step={5}
            value={degree}
            onChange={handleDegreeChange}
            className="h-2 w-full max-w-xs cursor-pointer accent-primary"
          />
          <span className="font-mono type-sm font-semibold text-foreground tabular-nums">
            {degree}
          </span>
        </div>

        <p className="font-mono type-sm text-muted-foreground tabular-nums">
          GPU speedup {current.gpuSpeedup} ({current.gpuSeconds} vs{" "}
          {current.cpuSeconds} CPU)
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="type-sm font-medium text-foreground">
              NumPy (companion matrix)
            </span>
            <span className="font-mono type-sm font-semibold text-destructive tabular-nums">
              {formatLogError(current.numpyLogMae)} MAE
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-destructive transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${errorToPercent(current.numpyLogMae)}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="type-sm font-medium text-foreground">
              PolySolve (genetic algorithm)
            </span>
            <span className="font-mono type-sm font-semibold text-signal tabular-nums">
              {formatLogError(current.polysolveLogMae)} MAE
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-signal transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${errorToPercent(current.polysolveLogMae)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-md bg-secondary/45 p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Log-scale mean absolute error from degree 5 to 100. At degree ${degree}, NumPy error is ${formatLogError(current.numpyLogMae)} and PolySolve error stays below 1e-12.`}
        >
          {/* Reference horizontal guides */}
          {[-12, 1.6, 17, 34].map((tick) => (
            <line
              key={tick}
              x1={padX}
              x2={width - padX}
              y1={toY(tick)}
              y2={toY(tick)}
              stroke="currentColor"
              className="text-border"
              strokeWidth={1}
              strokeDasharray="3 4"
            />
          ))}

          {/* Active degree cursor */}
          <line
            x1={markerX}
            x2={markerX}
            y1={padY}
            y2={height - padY}
            stroke="currentColor"
            className="text-muted-foreground/50"
            strokeWidth={1}
          />

          {/* NumPy MAE curve */}
          <path
            d={numpyPath}
            fill="none"
            stroke="currentColor"
            className="text-destructive"
            strokeWidth={2.25}
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* PolySolve MAE curve */}
          <path
            d={polyPath}
            fill="none"
            stroke="currentColor"
            className="text-signal"
            strokeWidth={2.25}
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Active dots */}
          <circle
            cx={markerX}
            cy={numpyMarkerY}
            r={5}
            className="fill-destructive stroke-card"
            strokeWidth={2}
          />
          <circle
            cx={markerX}
            cy={polyMarkerY}
            r={5}
            className="fill-signal stroke-card"
            strokeWidth={2}
          />

          {/* Axis endpoints */}
          <text
            x={padX}
            y={height - 2}
            className="fill-muted-foreground text-[11px] font-mono"
          >
            deg 5
          </text>
          <text
            x={toX(40)}
            y={height - 2}
            textAnchor="middle"
            className="fill-muted-foreground text-[11px] font-mono"
          >
            deg 40
          </text>
          <text
            x={toX(80)}
            y={height - 2}
            textAnchor="middle"
            className="fill-muted-foreground text-[11px] font-mono"
          >
            deg 80
          </text>
          <text
            x={width - padX}
            y={height - 2}
            textAnchor="end"
            className="fill-muted-foreground text-[11px] font-mono"
          >
            deg 100
          </text>
        </svg>
      </div>

      <p className="mt-3 type-sm text-muted-foreground">
        Log-scale mean absolute error interpolated from PolySolve v0.7.0
        benchmarks. Lower is better.
      </p>
    </div>
  );
}

/**
 * Variant 3: Compact interactive polynomial root solver wired to the same
 * Web Worker backend as `/demo`.
 */
function MiniSolverStage() {
  const [coeffs, setCoeffs] = useState("2, -3, -5");
  const [formatted, setFormatted] = useState("2x^2 - 3x - 5");
  const [findComplex, setFindComplex] = useState<boolean>(false);
  const [selectedPreset, setSelectedPreset] = useState<string>(
    MINI_PRESETS[0].label
  );
  const [isCalculating, setIsCalculating] = useState(false);
  const [output, setOutput] = useState(
    "Click Solve roots to run against the PolySolve API."
  );

  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    workerRef.current = new Worker("/api-worker.js");
    const onMessage = (event: MessageEvent) => {
      const { type, requestType, payload } = event.data;
      if (type === "result") {
        if (requestType === "format") {
          setFormatted(payload);
          return;
        }
        setOutput(String(payload));
        setIsCalculating(false);
      } else if (type === "error") {
        if (payload === "Failed to fetch") {
          setOutput("Solver API is currently offline or unreachable.");
        } else {
          setOutput(`Error: ${payload}`);
        }
        setIsCalculating(false);
      }
    };
    workerRef.current.addEventListener("message", onMessage);
    return () => workerRef.current?.terminate();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      workerRef.current?.postMessage({ type: "format", payload: coeffs, id: 1 });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [coeffs]);

  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const preset = MINI_PRESETS.find((item) => item.label === e.target.value);
    if (!preset) return;
    setSelectedPreset(preset.label);
    setCoeffs(preset.coeffs);
    setFindComplex(preset.findComplex);
    trackHeroInteraction("mini_solver", "select_preset", preset.label);
  };

  const handleSolve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workerRef.current) return;

    setIsCalculating(true);
    setOutput("Calculating roots...");
    trackHeroInteraction(
      "mini_solver",
      "solve_roots",
      findComplex ? "complex" : "real"
    );

    workerRef.current.postMessage({
      type: "solve",
      payload: {
        coeffs,
        options: {
          find_complex: findComplex,
          num_of_generations: 10,
          data_size: 10000,
          mutation_strength: 0.01,
          elite_ratio: 0.05,
          crossover_ratio: 0.45,
          mutation_ratio: 0.4,
          selection_percentile: 0.66,
          blend_alpha: 0.5,
          root_precision: 2,
        },
      },
    });
  };

  return (
    <form
      onSubmit={handleSolve}
      className="mx-auto w-full max-w-4xl rounded-lg border border-border bg-card p-5 sm:p-6"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
        <div className="space-y-1.5 md:col-span-5">
          <Label
            htmlFor="hero-coeffs-input"
            className="type-sm font-medium text-foreground"
          >
            Coefficients (highest degree first)
          </Label>
          <Input
            id="hero-coeffs-input"
            value={coeffs}
            onChange={(e) => {
              setCoeffs(e.target.value);
              setSelectedPreset("");
            }}
            disabled={isCalculating}
            placeholder="e.g., 2, -3, -5"
            className="h-10 bg-background font-mono type-sm"
          />
        </div>

        <div className="space-y-1.5 md:col-span-4">
          <Label
            htmlFor="hero-preset-select"
            className="type-sm font-medium text-foreground"
          >
            Example
          </Label>
          <select
            id="hero-preset-select"
            value={selectedPreset}
            onChange={handlePresetChange}
            disabled={isCalculating}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 type-sm text-foreground outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <option value="">Custom polynomial</option>
            {MINI_PRESETS.map((preset) => (
              <option key={preset.label} value={preset.label}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <Button
            type="submit"
            disabled={isCalculating}
            className="h-10 w-full font-semibold"
          >
            {isCalculating ? "Solving..." : "Solve roots"}
          </Button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono type-sm text-muted-foreground">
          {formatted ? `f(x) = ${formatted}` : "Enter comma-separated numbers"}
        </p>

        <label className="flex cursor-pointer items-center gap-2 type-sm text-foreground">
          <input
            type="checkbox"
            checked={findComplex}
            onChange={(e) => setFindComplex(e.target.checked)}
            disabled={isCalculating}
            className="h-4 w-4 rounded accent-primary"
          />
          <span>Find complex roots</span>
        </label>
      </div>

      <div className="mt-4 overflow-hidden rounded-md bg-[#0c1220] px-4 py-3 text-emerald-300 dark:border dark:border-border">
        <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono type-sm leading-relaxed">
          <code>{output}</code>
        </pre>
      </div>

      <div className="mt-3 flex justify-end">
        <Link
          href="/demo"
          onClick={() =>
            trackHeroCtaClick("mini_solver", "open_full_workbench")
          }
          className="type-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Open full calculus and GA workbench
        </Link>
      </div>
    </form>
  );
}

/**
 * Client-side A/B/C hero experiment container rotating visitors uniformly
 * across three domain-native stages (`code`, `stability`, `mini_solver`) and
 * reporting GA4 exposure, interaction, and CTA metrics.
 */
export function HeroExperiment() {
  const [variant, setVariant] = useState<HeroVariant | null>(null);

  useEffect(() => {
    const resolved = resolveHeroVariant();
    setVariant(resolved.variant);
    trackHeroExposure(resolved.variant, resolved.isForced);
  }, []);

  const activeVariant: HeroVariant = variant ?? "code";

  return (
    <>
      <section className="pt-24 pb-16 sm:pt-28 sm:pb-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-5xl text-center">
            <h1 className="text-balance text-[clamp(2.4rem,5.4vw,4.35rem)] font-bold leading-[1.02] tracking-[-0.04em] text-foreground">
              Solve high-degree polynomials without drift.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl type-body text-muted-foreground">
              A Python library combining a Numba and CUDA genetic algorithm with
              exact polynomial calculus for real and complex roots.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-11 px-6 text-[1rem] font-semibold"
              >
                <Link
                  href="/demo"
                  onClick={() =>
                    trackHeroCtaClick(activeVariant, "open_live_solver")
                  }
                >
                  Open live solver
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <InstallCommand
                onCopy={() =>
                  trackHeroCtaClick(activeVariant, "pip_install_copy")
                }
              />
            </div>
          </div>

          <div className="mt-10 min-h-[340px] sm:mt-12">
            {variant === null ? (
              <div
                aria-hidden="true"
                className="mx-auto h-[340px] w-full max-w-4xl rounded-lg border border-border bg-card/60"
              />
            ) : variant === "code" ? (
              <div className="mx-auto w-full max-w-4xl rounded-lg border border-border bg-card p-5 sm:p-6">
                <QuickStartStage
                  onTabChange={(tabId) =>
                    trackHeroInteraction("code", "switch_code_tab", tabId)
                  }
                  onCodeCopy={(tabId) =>
                    trackHeroInteraction("code", "copy_code", tabId)
                  }
                />
              </div>
            ) : variant === "stability" ? (
              <StabilityComparisonStage />
            ) : (
              <MiniSolverStage />
            )}
          </div>
        </div>
      </section>

      {/* Avoid duplicating the code stage immediately below itself when Variant 1 is active */}
      {variant !== null && variant !== "code" && (
        <section className="border-t border-border bg-secondary/40 py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-3 lg:col-span-4">
              <h2 className="type-heading text-foreground">Quick start</h2>
              <p className="type-body text-muted-foreground">
                Initialize a Function with coefficients, then compute real
                roots, complex roots, derivatives, integrals, or GPU-accelerated
                solves.
              </p>
              <p className="pt-1 type-sm">
                <Link
                  href="/docs/quick-start"
                  className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                >
                  Read full documentation
                </Link>
              </p>
            </div>

            <div className="lg:col-span-8">
              <QuickStartStage
                onTabChange={(tabId) =>
                  trackHeroInteraction(activeVariant, "switch_code_tab", tabId)
                }
                onCodeCopy={(tabId) =>
                  trackHeroInteraction(activeVariant, "copy_code", tabId)
                }
              />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
