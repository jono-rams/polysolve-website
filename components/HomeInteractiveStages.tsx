"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { cn } from "@/lib/utils";

type InstallCommandProps = {
  onCopy?: () => void;
};

/**
 * Click-to-copy pip install command bar for the opening hero.
 */
export function InstallCommand({ onCopy }: InstallCommandProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("pip install polysolve");
      setCopied(true);
      onCopy?.();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="group inline-flex h-11 items-center gap-3 rounded-md border border-border bg-card px-4 font-mono type-sm text-foreground transition-[border-color,background-color] duration-150 hover:border-foreground/30 hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="Copy pip install polysolve command"
    >
      <span className="select-none text-muted-foreground">$</span>
      <span>pip install polysolve</span>
      {copied ? (
        <Check className="h-4 w-4 text-signal" />
      ) : (
        <Copy className="h-4 w-4 text-muted-foreground transition-colors duration-150 group-hover:text-foreground" />
      )}
    </button>
  );
}

const CODE_TABS = [
  {
    id: "roots",
    label: "Real and complex roots",
    filename: "roots.py",
    code: `from polysolve import Function, GAOptions

# Define f(x) = 2x^2 - 3x - 5 directly from descending coefficients
f = Function([2, -3, -5])

# Hybrid solver (Numba CPU + Aberth-Ehrlich refinement)
opts = GAOptions(num_of_generations=25, seed=42)
real_roots = f.get_real_roots(opts)
print(f"Real roots: {real_roots}")
# [-1.   2.5]

# Search the full complex plane
f_complex = Function([1, 0, 1])  # x^2 + 1
all_roots = f_complex.get_roots(opts)
print(f"All roots: {all_roots}")
# [0.-1.j  0.+1.j]`,
  },
  {
    id: "calculus",
    label: "Calculus and arithmetic",
    filename: "calculus.py",
    code: `from polysolve import Function

# f(x) = x^3 + 2x^2 + 5
f = Function([1, 2, 0, 5])
y = f(5)  # Direct callable evaluation

# First derivative, nth derivative, and indefinite integral
df = f.derivative()
d2f = f.nth_derivative(2)
integral = f.integral(constant_of_integration=10)

# Operators: +, -, *, **, unary negation, scalar shifts
g = Function([3, -4])
combined = ((f + g) * 2) - 1
squared = g ** 2`,
  },
  {
    id: "cuda",
    label: "CUDA acceleration",
    filename: "cuda_solver.py",
    code: `import numpy as np
from polysolve import Function, GAOptions

# High-degree polynomial (degree 100)
coeffs = np.random.default_rng(42).uniform(-1.0, 1.0, size=101)
poly = Function(coeffs)

options = GAOptions(
    num_of_generations=25,
    data_size=500_000,
    root_precision=12,
    find_complex=True,
    polish=True,
)

# Offload population evolution to an NVIDIA GPU via CuPy
roots = poly.get_roots(options=options, use_cuda=True)`,
  },
] as const;

type QuickStartStageProps = {
  onTabChange?: (tabId: string) => void;
  onCodeCopy?: (tabId: string) => void;
};

/**
 * Interactive Python quick-start code stage with single-row keyboard-accessible underline tabs.
 */
export function QuickStartStage({
  onTabChange,
  onCodeCopy,
}: QuickStartStageProps) {
  const [activeId, setActiveId] =
    useState<(typeof CODE_TABS)[number]["id"]>("roots");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeTab = CODE_TABS.find((t) => t.id === activeId) ?? CODE_TABS[0];

  const selectTab = (tabId: (typeof CODE_TABS)[number]["id"]) => {
    setActiveId(tabId);
    onTabChange?.(tabId);
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % CODE_TABS.length;
    if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + CODE_TABS.length) % CODE_TABS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = CODE_TABS.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = CODE_TABS[nextIndex];
    selectTab(nextTab.id);
    const el = tabRefs.current[nextIndex];
    el?.focus();
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="PolySolve code examples"
        className="tab-scroller flex flex-nowrap gap-6 overflow-x-auto border-b border-border"
      >
        {CODE_TABS.map((tab, index) => {
          const isSelected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`quickstart-tab-${tab.id}`}
              role="tab"
              type="button"
              tabIndex={isSelected ? 0 : -1}
              aria-selected={isSelected}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "relative shrink-0 whitespace-nowrap pb-3 type-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        aria-labelledby={`quickstart-tab-${activeTab.id}`}
        className="pt-2"
      >
        <CodeBlock
          language="python"
          filename={activeTab.filename}
          onCopy={() => onCodeCopy?.(activeTab.id)}
        >
          {activeTab.code}
        </CodeBlock>
      </div>
    </div>
  );
}

const BENCHMARKS = [
  {
    id: "stability",
    tabLabel: "Stability stress",
    heading: "Up to 236 million times lower error",
    summary:
      "On extreme dynamic ranges (1e-12 to 1e12), tiny leading coefficients, and Chebyshev T_40, PolySolve maintains machine-precision Bini backward error with 100% root recall where numpy.roots degrades.",
    image: "/benchmark-stability-chart.png",
    imageAlt:
      "Bar chart comparing Bini relative backward error of NumPy against PolySolve across ill-conditioned stability stress tests.",
  },
  {
    id: "accuracy",
    tabLabel: "Real & complex",
    heading: "30x to 39x lower error at degree 100",
    summary:
      "Across degree 3 to 100 polynomials, PolySolve achieves 100% recall with Bini backward error around 1.5e-16 on real coefficients and 1.8e-16 on complex coefficients.",
    image: "/benchmark-accuracy-chart.png",
    imageAlt:
      "Log-scale chart comparing Bini relative backward error of NumPy CPU against PolySolve CPU and PolySolve GPU from degree 3 to 100.",
  },
  {
    id: "extreme",
    tabLabel: "Up to degree 400",
    heading: "100% recall through degree 400",
    summary:
      "Overflow-safe reciprocal evaluation keeps accuracy at 2.42e-16 on degree-400 polynomials (65x lower error than numpy.roots), finishing in 0.20s on GPU and 0.36s on CPU.",
    image: "/benchmark-extreme-chart.png",
    imageAlt:
      "Chart comparing runtime and Bini backward error of NumPy and PolySolve from degree 100 to 400.",
  },
  {
    id: "speedup",
    tabLabel: "GPU speedup",
    heading: "6x to 11x faster with CUDA",
    summary:
      "At 500,000 candidates per generation, cached dynamic shared-memory CUDA kernels accelerate PolySolve by 6.1x to 11.1x over the Numba CPU backend.",
    image: "/benchmark-speedup-chart.png",
    imageAlt:
      "Bar chart showing PolySolve GPU vs CPU speedup factors ranging from 6.1x to 11.1x across degree 3 to 100.",
  },
  {
    id: "ablation",
    tabLabel: "Solver ablation",
    heading: "Why hybrid Aberth-Ehrlich wins",
    summary:
      "Compares Pure GA, Pure GA with implicit Maehly deflation, and Hybrid GA with Aberth-Ehrlich refinement on equispaced roots from degree 3 to 16.",
    image: "/benchmark-ablation-chart.png",
    imageAlt:
      "Chart comparing root recall, backward error, and runtime for Pure GA, Maehly deflation, and Hybrid GA with Aberth-Ehrlich refinement.",
  },
] as const;

/**
 * Interactive benchmark showcase pairing concise analysis with v1.0.0 charts.
 */
export function BenchmarkShowcase() {
  const [activeId, setActiveId] =
    useState<(typeof BENCHMARKS)[number]["id"]>("stability");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = BENCHMARKS.find((b) => b.id === activeId) ?? BENCHMARKS[0];

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % BENCHMARKS.length;
    if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + BENCHMARKS.length) % BENCHMARKS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = BENCHMARKS.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = BENCHMARKS[nextIndex];
    setActiveId(nextTab.id);
    const el = tabRefs.current[nextIndex];
    el?.focus();
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="type-heading text-foreground">
          Benchmarks against NumPy up to degree 400
        </h2>

        <div
          role="tablist"
          aria-label="Benchmark chart selector"
          className="tab-scroller flex flex-nowrap gap-6 overflow-x-auto border-b border-border"
        >
          {BENCHMARKS.map((item, index) => {
            const isSelected = item.id === activeId;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`benchmark-tab-${item.id}`}
                role="tab"
                type="button"
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                onClick={() => setActiveId(item.id)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={cn(
                  "relative shrink-0 whitespace-nowrap pb-2.5 type-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        aria-labelledby={`benchmark-tab-${current.id}`}
        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
      >
        <div className="space-y-4 lg:col-span-4">
          <h3 className="type-body font-semibold text-foreground">
            {current.heading}
          </h3>
          <p className="type-body text-muted-foreground">{current.summary}</p>
          <p className="type-sm text-muted-foreground pt-1">
            <Link
              href="/docs/benchmarks"
              className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
            >
              Read benchmark script and methodology
            </Link>
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-white p-3 sm:p-4 lg:col-span-8">
          <Image
            src={current.image}
            alt={current.imageAlt}
            width={1200}
            height={720}
            className="h-auto w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}
