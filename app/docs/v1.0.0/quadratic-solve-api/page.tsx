import { DocsPagination } from "@/components/DocsPagination";
import CodeBlock from "@/components/CodeBlock";

export default function QuadraticSolvePage() {
  return (
    <div className="space-y-8">
      <h1>Function.quadratic_solve()</h1>

      <section className="space-y-4">
        <p>
          For degree-2 polynomials, <code>quadratic_solve()</code> computes
          exact roots analytically using a cancellation-safe Vieta formulation
          with conjugate-safe sign selection (
          <code>(conj(b) * sqrt(D)).real &gt;= 0</code>). It supports both real
          and complex coefficients.
        </p>
        <p>
          The method returns a sorted <code>np.ndarray</code> of two roots:{" "}
          <code>float64</code> when both roots are real within{" "}
          <code>1e-15</code>, and <code>complex128</code> otherwise.
        </p>
        <CodeBlock language="python">
          {`from polysolve import Function

# Real roots: x^2 - x - 6
f_real = Function([1, -1, -6])
print(f_real.quadratic_solve())
# array([-2.,  3.])  dtype=float64

# Complex roots: x^2 + 1
f_complex = Function([1, 0, 1])
print(f_complex.quadratic_solve())
# array([-0.-1.j,  0.+1.j])  dtype=complex128

# Complex coefficients
f_cc = Function([1, -2j, -1])
print(f_cc.quadratic_solve())
# array([0.+1.j, 0.+1.j])  dtype=complex128`}
        </CodeBlock>
      </section>

      <DocsPagination />
    </div>
  );
}
