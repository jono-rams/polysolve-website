import { HeroExperiment } from "@/components/HeroExperiment";
import { BenchmarkShowcase } from "@/components/HomeInteractiveStages";

const CAPABILITIES = [
  {
    title: "Stable roots at high degree",
    description:
      "Pairs global genetic search with overflow-safe Aberth-Ehrlich refinement for 100% root recall verified up to degree 400, outperforming numpy.roots on ill-conditioned polynomials.",
  },
  {
    title: "Optional CUDA GPU execution",
    description:
      "Pass use_cuda=True to run cached dynamic shared-memory CUDA kernels for 6x to 11x faster solves at 500,000 candidates.",
  },
  {
    title: "JIT-compiled CPU backend",
    description:
      "Compiles with Numba across CPU threads out of the box, with opt-in implicit Maehly deflation for pure-GA runs.",
  },
  {
    title: "Python polynomial arithmetic and calculus",
    description:
      "Construct with Function([2, -3, -5]), evaluate with f(x), and use +, -, *, **, unary negation, derivatives, and indefinite integrals.",
  },
  {
    title: "Real and complex roots",
    description:
      "Solves across the full complex plane and along the real line for complex coefficients, with PEP 561 type hints.",
  },
];

/**
 * PolySolve landing page featuring an A/B/C hero experiment, capability list,
 * and benchmark charts.
 */
export default function Home() {
  return (
    <div className="w-full">
      <HeroExperiment />

      {/* Capabilities: Asymmetric editorial layout with hairline dividers */}
      <section className="border-t border-border py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <h2 className="type-heading text-foreground">
              Built for degree 2 to 400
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
