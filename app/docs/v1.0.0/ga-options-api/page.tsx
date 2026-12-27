import { DocsPagination } from "@/components/DocsPagination";
import CodeBlock from "@/components/CodeBlock";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type OptionRow = {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
  warning?: { title: string; body: string };
};

const OPTIONS: OptionRow[] = [
  {
    name: "find_complex",
    type: "bool",
    defaultValue: "True",
    description: "Whether to search the complex plane in addition to real roots.",
  },
  {
    name: "num_of_generations",
    type: "int",
    defaultValue: "25",
    description:
      "Number of genetic algorithm iterations. Must be a non-boolean integer >= 1.",
  },
  {
    name: "data_size",
    type: "int",
    defaultValue: "100000",
    description:
      "Candidate population size per generation. Larger populations improve global coverage at higher compute cost.",
  },
  {
    name: "mutation_strength",
    type: "float",
    defaultValue: "0.01",
    description:
      "Standard deviation of multiplicative Gaussian mutation (e.g. 0.01 for 1%). Must be finite and >= 0.",
  },
  {
    name: "elite_ratio",
    type: "float",
    defaultValue: "0.05",
    description:
      "Fraction of top solutions carried over unchanged each generation (elitism).",
  },
  {
    name: "crossover_ratio",
    type: "float",
    defaultValue: "0.45",
    description:
      "Fraction of the next generation produced by breeding two parents from the parent pool.",
  },
  {
    name: "mutation_ratio",
    type: "float",
    defaultValue: "0.40",
    description:
      "Fraction of the next generation produced by mutating candidate solutions.",
  },
  {
    name: "selection_percentile",
    type: "float",
    defaultValue: "0.66",
    description:
      "Top fraction of solutions used as the crossover parent pool (0 < p <= 1.0). Higher values preserve multiple root niches.",
  },
  {
    name: "blend_alpha",
    type: "float",
    defaultValue: "0.5",
    description:
      "Expansion factor for Blend Crossover (BLX-alpha). 0.0 interpolates strictly between parents; 0.5 expands the interval by 50%.",
  },
  {
    name: "root_precision",
    type: "int",
    defaultValue: "5",
    description:
      "Controls tolerance-based root clustering (10^(-root_precision)) and the Bini backward-error acceptance threshold (10^(-(root_precision + 1))).",
    warning: {
      title: "Precision limit",
      body: "Values above 15 emit a UserWarning because IEEE 754 float64 only carries 15 to 16 significant digits.",
    },
  },
  {
    name: "polish",
    type: "bool",
    defaultValue: "True",
    description:
      "Applies overflow-safe Aberth-Ehrlich refinement (and 1-to-1 real-line Newton snapping) after the GA finishes. Set False for pure-GA benchmarking.",
  },
  {
    name: "deflate",
    type: "bool",
    defaultValue: "False",
    description:
      "When True and polish=False, enables iterative pure-GA rounds using implicit Maehly deflation (|P(x) - y| / prod(|x - r_j|)) without mutating coefficients. Treated as a no-op when polish=True.",
  },
  {
    name: "seed",
    type: "Optional[int]",
    defaultValue: "None",
    description:
      "Non-negative integer seed for deterministic, reproducible runs. Leave as None for unseeded randomness.",
  },
];

export default function GaOptionsPage() {
  return (
    <div className="space-y-8">
      <h1>GA_Options API</h1>

      <section className="space-y-4">
        <p>
          Configure the solver using <code>GA_Options</code> (or its alias{" "}
          <code>GAOptions</code>). All fields are strictly validated in{" "}
          <code>__post_init__</code>.
        </p>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Removed in v1.0.0</AlertTitle>
          <AlertDescription>
            The deprecated <code>min_range</code> and <code>max_range</code>{" "}
            fields were removed. Cauchy&apos;s bound is always computed
            automatically from the normalized polynomial coefficients.
          </AlertDescription>
        </Alert>

        <CodeBlock language="python">
          {`from polysolve import Function, GAOptions

opts = GAOptions(
    num_of_generations=25,
    data_size=500000,
    selection_percentile=0.75,
    blend_alpha=0.75,
    find_complex=True,
    polish=True,   # Aberth-Ehrlich + real-line Newton refinement
    deflate=False, # Opt-in implicit Maehly deflation when polish=False
    seed=42,
)

f = Function([1, 0, -15, 0, 10, 0])
roots = f.get_roots(options=opts)`}
        </CodeBlock>
      </section>

      <section className="border-t border-border pt-6">
        <h2>Parameters</h2>
        <div className="mt-4 divide-y divide-border">
          {OPTIONS.map((opt) => (
            <div key={opt.name} className="space-y-2 py-5 first:pt-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <code className="font-mono font-semibold text-foreground">
                  {opt.name}
                </code>
                <div className="flex flex-wrap gap-x-6 gap-y-1 type-sm text-muted-foreground">
                  <span>
                    Type <code>{opt.type}</code>
                  </span>
                  <span>
                    Default <code>{opt.defaultValue}</code>
                  </span>
                </div>
              </div>
              <p>{opt.description}</p>
              {opt.warning && (
                <Alert variant="destructive" className="mt-3">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>{opt.warning.title}</AlertTitle>
                  <AlertDescription>{opt.warning.body}</AlertDescription>
                </Alert>
              )}
            </div>
          ))}
        </div>

        <p className="mt-6 border-t border-border pt-4">
          The sum of <code>elite_ratio</code>, <code>crossover_ratio</code>, and{" "}
          <code>mutation_ratio</code> must be less than or equal to{" "}
          <code>1.0</code>. Any remainder is filled with fresh random solutions
          to preserve diversity.
        </p>
      </section>

      <DocsPagination />
    </div>
  );
}
