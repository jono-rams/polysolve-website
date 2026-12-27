import { DocsPagination } from "@/components/DocsPagination";
import CodeBlock from "@/components/CodeBlock";

export default function QuickStartPage() {
  return (
    <div className="space-y-8">
      <h1>Quick Start</h1>

      <section className="space-y-4">
        <p>
          Define a polynomial in descending power order, run calculus or
          operator arithmetic, and solve for real or complex roots with the
          hybrid solver.
        </p>
        <CodeBlock language="python">
          {`import polysolve
from polysolve import Function, GAOptions  # alias for GA_Options

print(f"polysolve version: {polysolve.__version__}")
# > polysolve version: 1.0.0

# 1. Define f(x) = 2x^2 - 3x - 5 directly from descending coefficients
f1 = Function([2, -3, -5])
f2 = Function.from_coefficients([3, -4, -5])

print(f"Function f1: {f1}")
# > Function f1: 2x^2 - 3x - 5

# 2. Evaluate directly with f(x) or solve_y(x)
print(f"f1(5) = {f1(5)}")
# > f1(5) = 30.0

# 3. Operators: unary negation, scalar arithmetic, integer powers
print(f"-f1: {-f1}")          # -2x^2 + 3x + 5
print(f"f1 + 5: {f1 + 5}")    # 2x^2 - 3x
print(f"f1 ** 2: {f1 ** 2}")  # 4x^4 - 12x^3 - 11x^2 + 30x + 25

# 4. Derivatives and indefinite integral
print(f"Derivative: {f1.derivative()}")                # 4x - 3
print(f"2nd derivative: {f1.nth_derivative(2)}")       # 4
print(f"Integral: {f2.integral(constant_of_integration=2)}")  # x^3 - 2x^2 - 5x + 2

# 5. Exact analytical quadratic solver
print(f"Analytic roots: {f1.quadratic_solve()}")
# > Analytic roots: [-1.   2.5]

# 6. Hybrid solver (GA + Aberth-Ehrlich refinement) on CPU
opts = GAOptions(num_of_generations=20, seed=42)
print(f"Real roots: {f1.get_real_roots(opts, use_cuda=False)}")
# > Real roots: [-1.   2.5]

# 7. Find all roots (real + complex)
f_complex = Function([1, 0, 1])  # x^2 + 1
print(f"All roots: {f_complex.get_roots(opts)}")
# > All roots: [0.-1.j 0.+1.j]`}
        </CodeBlock>
      </section>

      <DocsPagination />
    </div>
  );
}
