import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroPolynomialCanvas } from "@/components/HeroPolynomialCanvas";
import {
  BenchmarkShowcase,
  InstallCommand,
  QuickStartStage,
} from "@/components/HomeInteractiveStages";

const CAPABILITIES = [
  {
    title: "Stable roots at high degree",
    description:
      "A genetic algorithm searches directly for roots without ill-conditioned companion matrices, avoiding the floating-point blowups that break standard solvers.",
  },
  {
    title: "GPU speed when scale grows",
    description:
      "Switch on CUDA acceleration with a single flag to run large candidate populations in parallel on NVIDIA GPUs for 15x to 24x faster solves.",
  },
  {
    title: "Fast CPU execution out of the box",
    description:
      "No GPU required. The default CPU backend compiles with Numba and runs across CPU threads so everyday workloads stay responsive.",
  },
  {
    title: "Natural Python arithmetic",
    description:
      "Add, subtract, multiply, differentiate, and integrate polynomials using familiar Python operators and a clean Function object.",
  },
  {
    title: "Full complex plane coverage",
    description:
      "Find both real and complex roots from a single call, with native support for complex coefficients across arithmetic and calculus.",
  },
];

/**
 * PolySolve landing page featuring a full-bleed interactive convergence hero,
 * dark-ink quick-start code workbench, hairline capability grid, and benchmark monograph.
 */
export default function Home() {
  return (
    <div className="w-full">
      {/* Opening Hero: Full-bleed to y = 0 with monumental type + live convergence stage */}
      <section className="relative overflow-hidden math-grid-bg pt-28 pb-20 sm:pt-36 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(19,56,190,0.11),transparent_72%)] dark:bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(79,124,255,0.18),transparent_72%)]"
        />

        <div className="relative mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="animate-rise text-[clamp(3.1rem,7.2vw,6.2rem)] font-bold leading-[0.95] tracking-[-0.045em] text-foreground">
              Solve high-degree polynomials without drift.
            </h1>

            <p className="animate-rise-delay-1 mx-auto mt-6 max-w-2xl type-body text-muted-foreground">
              PolySolve pairs a Numba and CUDA genetic algorithm with exact
              polynomial calculus to find real and complex roots where standard
              solvers diverge.
            </p>

            <div className="animate-rise-delay-2 mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-11 px-6 text-[1rem] font-semibold">
                <Link href="/demo">
                  Open live solver
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <InstallCommand />
            </div>
          </div>

          <div className="mt-14 sm:mt-16">
            <HeroPolynomialCanvas />
          </div>
        </div>
      </section>

      {/* Interactive Quick-Start Code Stage on Deep Ink Surface */}
      <section className="bg-[#0b1324] py-20 text-[#eef3fb] sm:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-4">
            <h2 className="type-heading text-white">
              Start solving in thirty seconds
            </h2>
            <p className="type-body text-slate-300">
              Create a polynomial with a coefficient list, then inspect real
              roots, complex roots, derivatives, integrals, or GPU-accelerated
              solves using one consistent interface.
            </p>
            <p className="type-sm text-slate-400">
              Works with Python 3.9+ and standard NumPy arrays. Optional CuPy
              support enables CUDA execution without rewriting your model.
            </p>
          </div>

          <div className="lg:col-span-8">
            <QuickStartStage />
          </div>
        </div>
      </section>

      {/* Capabilities Grid: Architectural hairline divisions, zero nested cards */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl space-y-3">
            <h2 className="type-heading text-foreground">
              Built for numerical stability from degree 2 to 100
            </h2>
            <p className="type-body text-muted-foreground">
              Every part of PolySolve is designed so scientific computing code
              stays readable, predictable, and verifiable as polynomial degrees
              scale up.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 border-t border-border md:grid-cols-2">
            {CAPABILITIES.map((item, idx) => (
              <div
                key={item.title}
                className={`border-b border-border py-8 ${
                  idx % 2 === 0 ? "md:pr-10 md:border-r" : "md:pl-10"
                } ${
                  idx === CAPABILITIES.length - 1
                    ? "md:col-span-2 md:border-r-0 md:pr-0 md:pl-0"
                    : ""
                }`}
              >
                <div className={idx === CAPABILITIES.length - 1 ? "max-w-2xl" : ""}>
                  <h3 className="type-body font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 type-body text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benchmark Evidence Stage */}
      <section className="border-t border-border bg-secondary/40 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <BenchmarkShowcase />
        </div>
      </section>

      {/* Closing Full-Bleed Cobalt Band */}
      <section className="bg-[#0e2a8a] py-20 text-white sm:py-24">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-center">
          <div className="max-w-2xl space-y-3">
            <h2 className="type-heading text-white">
              Ready to integrate PolySolve into your workflow?
            </h2>
            <p className="type-body text-blue-100">
              Browse versioned API references, genetic algorithm tuning guides,
              and CUDA setup instructions.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="h-11 bg-white px-6 text-[1rem] font-semibold text-[#0e2a8a] hover:bg-blue-50"
          >
            <Link href="/docs">
              Read the documentation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
