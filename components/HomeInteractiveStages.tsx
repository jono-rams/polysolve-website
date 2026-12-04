"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { cn } from "@/lib/utils";

/**
 * Tactile click-to-copy pip install command bar for the opening hero.
 */
export function InstallCommand() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("pip install polysolve");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="group inline-flex h-11 items-center gap-3 rounded-md border border-border bg-card px-4 font-mono type-sm text-foreground transition-[border-color,background-color] duration-150 hover:border-primary/50 hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="Copy pip install polysolve command"
    >
      <span className="select-none text-signal">$</span>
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

/**
 * Interactive dark-surface code workbench with connected segmented tabs.
 */
export function QuickStartStage() {
  const [activeId, setActiveId] = useState<(typeof CODE_TABS)[number]["id"]>("roots");
  const activeTab = CODE_TABS.find((t) => t.id === activeId) ?? CODE_TABS[0];

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="PolySolve code examples"
        className="inline-flex flex-wrap rounded-lg border border-white/15 bg-white/5 p-1"
      >
        {CODE_TABS.map((tab) => {
          const isSelected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                "rounded-md px-4 py-2 type-sm font-medium transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                isSelected
                  ? "bg-white text-[#0b1324]"
                  : "text-slate-300 hover:text-white"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        <CodeBlock language="python" filename={activeTab.filename}>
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
      "Companion-matrix solvers such as NumPy are quick on low-degree polynomials, yet suffer catastrophic numerical instability as degree climbs, producing mean absolute errors exceeding 10^30. PolySolve's genetic algorithm stays grounded across every tested degree up to 100.",
    image: "/benchmark-accuracy-chart.png",
    imageAlt:
      "Log-scale chart comparing Mean Absolute Error of NumPy CPU against PolySolve CPU and PolySolve GPU from degree 3 to 100.",
    takeaway:
      "Lower is better. PolySolve CPU and GPU track near zero error while NumPy spikes sharply beyond degree 20.",
  },
  {
    id: "speed",
    tabLabel: "Runtime scaling",
    heading: "Predictable scaling on CPU and GPU",
    summary:
      "Numba JIT compilation parallelizes the CPU solver across cores with nearly flat wall-clock time as polynomial degree grows. Enabling CUDA shifts the entire curve down by more than an order of magnitude while keeping exact root stability.",
    image: "/benchmark-speed-chart.png",
    imageAlt:
      "Log-scale chart comparing wall-clock runtime of NumPy CPU, PolySolve CPU, and PolySolve GPU across polynomial degrees up to 100.",
    takeaway:
      "PolySolve GPU solves degree-100 polynomials in roughly one second with verified root accuracy.",
  },
  {
    id: "speedup",
    tabLabel: "GPU speedup",
    heading: "15x to 24x faster with CUDA",
    summary:
      "Because genetic algorithm populations evaluate independently in parallel, NVIDIA GPUs accelerate PolySolve by 15x to 24x over the already JIT-compiled Numba CPU solver, turning heavy research sweeps into interactive runs.",
    image: "/benchmark-speedup-chart.png",
    imageAlt:
      "Bar chart showing PolySolve GPU vs CPU speedup factors ranging from 24x at degree 10 to 15x at degree 100.",
    takeaway:
      "Measured on random polynomials with 20 generations and a population size of 500,000.",
  },
] as const;

/**
 * Interactive benchmark showcase pairing focused editorial analysis with
 * crisp white-framed matplotlib plots.
 */
export function BenchmarkShowcase() {
  const [activeId, setActiveId] = useState<(typeof BENCHMARKS)[number]["id"]>("accuracy");
  const current = BENCHMARKS.find((b) => b.id === activeId) ?? BENCHMARKS[0];

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          <h2 className="type-heading text-foreground">
            Measured against NumPy up to degree 100
          </h2>
          <p className="type-body text-muted-foreground">
            Compare numerical error, wall-clock runtime, and CUDA acceleration across
            random high-degree polynomials.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Benchmark chart selector"
          className="inline-flex w-fit rounded-lg border border-border bg-secondary p-1"
        >
          {BENCHMARKS.map((item) => {
            const isSelected = item.id === activeId;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "rounded-md px-3.5 py-1.5 type-sm font-medium transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "bg-card text-foreground shadow-xs"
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
        className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-4">
          <h3 className="type-body font-semibold text-foreground">
            {current.heading}
          </h3>
          <p className="type-body text-muted-foreground">{current.summary}</p>
          <p className="type-sm border-l-2 border-primary pl-4 text-muted-foreground">
            {current.takeaway}
          </p>
          <p className="type-sm text-muted-foreground pt-2">
            Full methodology and reproducible Python script are published in the{" "}
            <Link
              href="/docs/benchmarks"
              className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
            >
              benchmark documentation
            </Link>
            .
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-white p-3 sm:p-5 lg:col-span-8">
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
