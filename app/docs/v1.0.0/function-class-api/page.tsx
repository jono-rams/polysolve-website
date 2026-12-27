import { DocsPagination } from "@/components/DocsPagination";
import CodeBlock from "@/components/CodeBlock";

export default function FunctionApiPage() {
  return (
    <div className="space-y-8">
      <h1>Function Class API</h1>

      <section className="space-y-4">
        <h2>Initialization</h2>
        <p>
          Pass coefficients in descending power order directly to{" "}
          <code>Function([...])</code> or{" "}
          <code>Function.from_coefficients(...)</code>. Degree is inferred
          automatically and exact leading zeros are stripped. You can still
          allocate by degree and call <code>set_coeffs(...)</code> separately.
        </p>
        <CodeBlock language="python">
          {`from polysolve import Function

# Recommended: direct construction from descending coefficients
f1 = Function([2, -3, -5])                     # 2x^2 - 3x - 5
f2 = Function.from_coefficients([1+2j, 0, -5j]) # complex coefficients supported

# Legacy two-step construction (still supported)
f3 = Function(3)
f3.set_coeffs([4, -2, 0, -9])`}
        </CodeBlock>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Properties and formatting</h2>
        <p>
          <code>coefficients</code> returns a read-only NumPy array view (
          <code>flags.writeable = False</code>) so internal polynomial state
          cannot desync. <code>__str__()</code> formats in descending order and{" "}
          <code>__repr__()</code> is reconstructible.
        </p>
        <CodeBlock language="python">
          {`f = Function([2, -3, -5])
f.degree            # 2
f.largest_exponent  # 2
f.coefficients      # read-only array([ 2., -3., -5.])
str(f)              # '2x^2 - 3x - 5'
repr(f)             # 'Function(2, [2.0, -3.0, -5.0])'`}
        </CodeBlock>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Evaluation</h2>
        <p>
          Call <code>solve_y(x)</code> or invoke the instance directly as{" "}
          <code>f(x)</code> with an integer, float, complex number, or NumPy
          array.
        </p>
        <CodeBlock language="python">
          {`f = Function([2, -3, -5])
f.solve_y(2)  # -3.0
f(2)          # -3.0`}
        </CodeBlock>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Calculus</h2>
        <p>
          Compute first derivatives, nth-order derivatives, and indefinite
          integrals using <code>numpy.polynomial.Polynomial</code> under the
          hood. The deprecated <code>differential()</code> method was removed in{" "}
          <code>v1.0.0</code>.
        </p>
        <CodeBlock language="python">
          {`f = Function([1, 2, 0, 5])  # x^3 + 2x^2 + 5

df = f.derivative()                         # 3x^2 + 4x
d2f = f.nth_derivative(2)                   # 6x + 4
F = f.integral(constant_of_integration=10)  # 0.25x^4 + 0.6666...x^3 + 5x + 10`}
        </CodeBlock>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Root-finding</h2>
        <p>
          <code>get_roots()</code> searches the full complex plane.{" "}
          <code>get_real_roots()</code> filters for real roots and supports
          complex-coefficient polynomials evaluated along the real line on both
          CPU and CUDA. <code>solve_x(y_val)</code> solves <code>f(x) = y</code>
          ; for a degree-0 constant polynomial, it raises{" "}
          <code>ValueError</code> if it equals <code>y_val</code> everywhere and
          otherwise returns an empty typed array.
        </p>
        <CodeBlock language="python">
          {`from polysolve import Function, GAOptions

f = Function([1, 0, 1])  # x^2 + 1
opts = GAOptions(find_complex=True, seed=42)

all_roots = f.get_roots(options=opts)              # [0.-1.j, 0.+1.j]
real_roots = f.get_real_roots(options=opts)        # []
target_roots = f.solve_x(y_val=50, options=opts)   # solves x^2 + 1 = 50`}
        </CodeBlock>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Operators and equality</h2>
        <p>
          Supports addition, subtraction (polynomial or scalar), multiplication,
          in-place multiplication (<code>*=</code>), unary negation (
          <code>-f</code>) and plus (<code>+f</code>), non-negative integer
          powers (<code>f ** n</code>), and coefficient equality (
          <code>==</code>).
        </p>
        <CodeBlock language="python">
          {`f1 = Function([1, 2, 1])   # x^2 + 2x + 1
f2 = Function([3, -4])     # 3x - 4

f1 + f2     # x^2 + 5x - 3
f1 + 5      # x^2 + 2x + 6
-f1         # -x^2 - 2x - 1
f1 ** 2     # x^4 + 4x^3 + 6x^2 + 4x + 1
f1 * f2     # 3x^3 + 2x^2 - 5x - 4
f1 == f1    # True`}
        </CodeBlock>
      </section>

      <DocsPagination />
    </div>
  );
}
