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
    code: `import polysolve

# Define f(x) = 2x^2 - 3x - 5
f = polysolve.Function(2)
f.set_coeffs([2, -3, -5])

# Fast Numba-accelerated CPU solver for real roots
real_roots = f.get_real_roots()
print(f"Real roots: {real_roots}")
# [-1.0, 2.5]

# Search the full complex plane (v0.7.0+)
all_roots = f.get_roots(options={"find_complex": True})
print(f"All roots: {all_roots}")
# [-1.+0.j, 2.5+0.j]`,
  },
  {
    id: "calculus",
    label: "Calculus and arithmetic",
    filename: "calculus.py",
    code: `import polysolve

# f(x) = x^3 + 2x^2 + 5
f = polysolve.Function(3)
f.set_coeffs([1, 2, 0, 5])

# First derivative, nth derivative, and indefinite integral
df = f.derivative()
d2f = f.nth_derivative(2)
integral = f.integral(constant_of_integration=10)

# Natural Python operators (+, -, *)
g = polysolve.Function(1)
g.set_coeffs([3, -4])
combined = (f + g) * 2`,
  },
  {
    id: "cuda",
    label: "CUDA acceleration",
    filename: "cuda_solver.py",
    code: `import numpy as np
import polysolve

# High-degree polynomial (degree 100)
coeffs = np.random.rand(101)
poly = polysolve.Function(100)
poly.set_coeffs(coeffs)

options = polysolve.GA_Options(
    num_of_generations=150,
    data_size=1_000_000,
    root_precision=15,
    find_complex=True,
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
    id: "accuracy",
    tabLabel: "Root accuracy",
    heading: "Stable accuracy at high degree",
    summary:
      "Companion-matrix solvers such as NumPy lose numerical stability above degree 20, producing mean absolute errors exceeding 10^30. PolySolve's genetic algorithm stays near zero error across every tested degree up to 100.",
    image: "/benchmark-accuracy-chart.png",
    imageAlt:
      "Log-scale chart comparing Mean Absolute Error of NumPy CPU against PolySolve CPU and PolySolve GPU from degree 3 to 100.",
  },
  {
    id: "speed",
    tabLabel: "Runtime scaling",
    heading: "Predictable scaling on CPU and GPU",
    summary:
      "Numba JIT compilation keeps CPU wall-clock time nearly flat as polynomial degree grows. Enabling CUDA shifts runtime down by over an order of magnitude, solving degree-100 polynomials in about one second.",
    image: "/benchmark-speed-chart.png",
    imageAlt:
      "Log-scale chart comparing wall-clock runtime of NumPy CPU, PolySolve CPU, and PolySolve GPU across polynomial degrees up to 100.",
  },
  {
    id: "speedup",
    tabLabel: "GPU speedup",
    heading: "15x to 24x faster with CUDA",
    summary:
      "Because candidate populations evaluate independently in parallel, NVIDIA GPUs accelerate PolySolve by 15x to 24x over the Numba CPU solver across 20 generations and 500,000 candidates.",
    image: "/benchmark-speedup-chart.png",
    imageAlt:
      "Bar chart showing PolySolve GPU vs CPU speedup factors ranging from 24x at degree 10 to 15x at degree 100.",
  },
] as const;

/**
 * Interactive benchmark showcase pairing concise analysis with matplotlib charts.
 */
export function BenchmarkShowcase() {
  const [activeId, setActiveId] =
    useState<(typeof BENCHMARKS)[number]["id"]>("accuracy");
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
          Benchmarks against NumPy up to degree 100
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
