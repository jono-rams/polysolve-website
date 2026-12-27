import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DocsPagination } from "@/components/DocsPagination";
import CodeBlock from "@/components/CodeBlock";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function GaOptionsPage() {
  return (
    <div className="space-y-8 prose prose-invert max-w-none">
      <h1 className="text-4xl font-bold">GA_Options API</h1>
      <Card>
        <CardHeader>
          <CardTitle>5. API Reference: `GA_Options` Class</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            The <code>GA_Options</code> dataclass allows you to fine-tune the
            genetic algorithm used in the <code>solve_x</code> and{" "}
            <code>get_real_roots</code> methods. You can trade speed for
            accuracy and tune the algorithm&lsquo;s strategy for finding
            single vs. multiple roots.
          </p>
          <CodeBlock language="python">
            {`from polysolve import Function, GA_Options

# Configure a robust search for finding *all* real roots
custom_options = GA_Options(
    find_complex=True,
    num_of_generations=20,
    data_size=500000,
    
    # Widen the parent pool to 75% to keep all
    # "niches" (solution clouds) alive.
    selection_percentile=0.75,
    
    # Increase blend factor to 0.75 to allow
    # crossover to explore *outside* the parent range.
    blend_alpha=0.75,
    
    # Standard ratios
    elite_ratio=0.05,
    crossover_ratio=0.45,
    mutation_ratio=0.40,

    # Optional: fix the RNG seed for reproducible runs (v0.9.0+)
    seed=42
)

f = Function(5)
f.set_coeffs([1, 0, -15, 0, 10, 0])
# This search is now optimized for finding all roots
roots = f.get_real_roots(options=custom_options)`}
          </CodeBlock>
          <h4 className="text-xl font-semibold pt-2">Parameters</h4>
          <ul className="!mt-2 space-y-6">
            <li>
              <p>
                <strong>
                  <code>min_range</code> / <code>max_range</code>
                </strong>
                <span className="text-xs text-red-400 ml-3">Deprecated in v0.7.0</span>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The lower and upper bounds for the algorithm&lsquo;s random search
                space.
              </p>
              <p className="!mt-2 ml-4 text-base">
                <strong>Important:</strong> If you leave the defaults,
                PolySolve will automatically ignore them and instead calculate a
                guaranteed, mathematically-correct range using Cauchy&lsquo;s
                bound. This is the recommended behavior for most use cases.
              </p>
              <p className="!mt-2 ml-4 text-base">
                You should only set a custom range if you know your roots are in
                a specific, narrow area (e.g., <code>[0, 5]</code>). This will
                act as an &quot;expert override&quot; and can significantly
                speed up convergence.
              </p>
              <Alert variant="destructive" className="!mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Deprecation Warning</AlertTitle>
                <AlertDescription className="!mt-2 prose-p:!m-0">
                  <p>
                    In Polysolve v0.7.0+, the <code>min_range</code> and <code>max_range</code> parameters are deprecated and
                    no longer used. Cauchy&lsquo;s method is used to automatically find a
                    range that is likely to contain all roots.
                  </p>
                </AlertDescription>
              </Alert>
            </li>
            <li>
              <p>
                <strong>
                  <code>find_complex</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                Whether to search for complex roots in addition to real roots.
              </p>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>bool</code> |{" "}
                <strong>Default:</strong> <code>True</code>
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>num_of_generations</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The number of iterations (generations) the algorithm will run.
                More generations can lead to more accurate results.
              </p>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>int</code> | <strong>Default:</strong>{" "}
                <code>10</code>
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>data_size</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The total number of &quot;solutions&quot; (the population size)
                generated in each generation. A larger size increases the
                chance of finding all roots but is more computationally
                expensive.
              </p>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>int</code> |{" "}
                <strong>Default:</strong> <code>100000</code>
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>mutation_strength</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The percentage (e.g., 0.01 for 1%) by which a
                solution&lsquo;s value is randomly altered during a mutation.
              </p>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>float</code> |{" "}
                <strong>Default:</strong> <code>0.01</code> (1%)
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>elite_ratio</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The percentage (e.g., 0.05 for 5%) of the <strong>best</strong>{" "}
                solutions to carry over to the next generation unchanged
                (elitism).
              </p>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>float</code> |{" "}
                <strong>Default:</strong> <code>0.05</code> (5%)
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>crossover_ratio</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The percentage (e.g., 0.45 for 45%) of the next generation to be
                created by &quot;breeding&quot; two solutions from the parent
                pool.
              </p>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>float</code> |{" "}
                <strong>Default:</strong> <code>0.45</code> (45%)
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>mutation_ratio</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The percentage (e.g., 0.40 for 40%) of the next generation to be
                created by mutating solutions from the parent pool.
              </p>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>float</code> |{" "}
                <strong>Default:</strong> <code>0.40</code> (40%)
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>selection_percentile</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The top percentage (e.g., 0.66 for 66%) of solutions to use as
                the &quot;parent pool&quot; for crossover.
              </p>
              <p className="!mt-2 ml-4 text-base">
                This is a key parameter for multi-root finding. A smaller value
                (e.g., 0.5) is aggressive and converges quickly on a single
                root. A larger value (e.g., 0.75) preserves diversity and is
                much better at finding <strong>all</strong> real roots.
              </p>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>float</code> |{" "}
                <strong>Default:</strong> <code>0.66</code> (66%)
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>blend_alpha</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The expansion factor for Blend Crossover (BLX-α). This controls
                how far &quot;outside&quot; the parent&lsquo;s range a new
                child solution can be created.
              </p>
              <p className="!mt-2 ml-4 text-base">
                A value of <code>0.0</code> is purely interpolative (child is
                always between parents). A value of <code>0.5</code> (the
                default) allows the new search range to be 50% larger than the
                parent range, which is excellent for exploration.
              </p>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>float</code> |{" "}
                <strong>Default:</strong> <code>0.5</code>
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>root_precision</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                The number of decimal places to round roots to when clustering
                unique results. A smaller number (e.g., 3) groups roots more
                aggressively. A larger number (e.g., 7) is more precise but may
                return multiple near-identical roots.
              </p>
              <Alert variant="destructive" className="!mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Precision Warning</AlertTitle>
                <AlertDescription className="!mt-2 prose-p:!m-0">
                  <p>
                    Values above 15 are not recommended. PolySolve uses
                    standard 64-bit floats (`float64`), which are limited to
                    about 15-16 significant digits of precision (machine
                    epsilon).
                  </p>
                  <p className="!mt-2">
                    Setting <code>root_precision</code> higher than 15
                    demands an accuracy that is physically impossible for
                    floating-point math, and the solver will likely find
                    no roots.
                  </p>
                </AlertDescription>
              </Alert>
              <p className="!mt-2 ml-4 text-sm text-muted-foreground">
                <strong>Type:</strong> <code>int</code> | <strong>Default:</strong>{" "}
                <code>5</code>
              </p>
            </li>

            <li>
              <p>
                <strong>
                  <code>seed</code>
                </strong>
              </p>
              <p className="!mt-1 ml-4 text-base">
                Non-negative integer seed for reproducible runs. Leave as{" "}
                <code>None</code> for unseeded randomness. Raises{" "}
                <code>ValueError</code> for negative numbers, booleans, or
                non-integers.
              </p>
              <div className="!mt-2 ml-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span>
                  <strong>Type:</strong> <code>Optional[int]</code>
                </span>
                <span>
                  <strong>Default:</strong> <code>None</code>
                </span>
              </div>
            </li>
          </ul>
          <p>
            <strong>Note:</strong> The sum of <code>elite_ratio</code>,{" "}
            <code>crossover_ratio</code>, and <code>mutation_ratio</code> must
            be less than or equal to 1.0. The remaining percentage of the
            population will be filled with new random solutions to ensure
            diversity.
          </p>
        </CardContent>
      </Card>
      <DocsPagination />
    </div>
  );
}
