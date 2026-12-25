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
      "Searches directly for roots without ill-conditioned companion matrices, avoiding floating-point blowups.",
  },
  {
    title: "Optional CUDA GPU execution",
    description:
      "Pass use_cuda=True to evaluate large candidate populations in parallel on NVIDIA GPUs for 15x to 24x faster solves.",
  },
  {
    title: "JIT-compiled CPU backend",
    description:
      "Compiles with Numba and runs across CPU threads out of the box when no GPU is present.",
  },
  {
    title: "Python polynomial arithmetic and calculus",
    description:
      "Add, subtract, multiply, differentiate, and integrate polynomials with standard Python operators.",
  },
  {
    title: "Real and complex roots",
    description:
      "Find roots across the full complex plane with native support for complex coefficients.",
  },
];

/**
 * PolySolve landing page featuring a clean interactive convergence stage,
 * quick-start Python examples, capability list, and benchmark charts.
 */
export default function Home() {
  return (
    <div className="w-full">
      {/* Opening Hero: Bleeds to y = 0, keeps headline, primary action, and live canvas above the fold */}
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
                <Link href="/demo">
                  Open live solver
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <InstallCommand />
            </div>
          </div>

          <div className="mt-10 sm:mt-12">
            <HeroPolynomialCanvas />
          </div>
        </div>
      </section>

      {/* Quick-Start Code Stage */}
      <section className="border-t border-border bg-secondary/40 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-3 lg:col-span-4">
            <h2 className="type-heading text-foreground">Quick start</h2>
            <p className="type-body text-muted-foreground">
              Initialize a Function with coefficients, then compute real roots,
              complex roots, derivatives, integrals, or GPU-accelerated solves.
            </p>
            <p className="type-sm pt-1">
              <Link
                href="/docs/quick-start"
                className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
              >
                Read full documentation
              </Link>
            </p>
          </div>

          <div className="lg:col-span-8">
            <QuickStartStage />
          </div>
        </div>
      </section>

      {/* Capabilities: Asymmetric editorial layout with hairline dividers */}
      <section className="border-t border-border py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <h2 className="type-heading text-foreground">
              Built for degree 2 to 100
            </h2>
          </div>

          <div className="divide-y divide-border border-t border-border lg:col-span-8 lg:border-t-0">
            {CAPABILITIES.map((item) => (
              <div key={item.title} className="py-5 first:pt-0 last:pb-0">
                <h3 className="type-body font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1 type-body text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benchmarks */}
      <section className="border-t border-border bg-secondary/40 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <BenchmarkShowcase />
        </div>
      </section>
    </div>
  );
}
