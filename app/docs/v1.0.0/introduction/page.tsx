import { DocsPagination } from "@/components/DocsPagination";

export default function IntroductionPage() {
  return (
    <div className="space-y-8">
      <h1>PolySolve Documentation</h1>

      <section className="space-y-4">
        <p>
          PolySolve <code>v1.0.0</code> is a Python library for representing,
          manipulating, and solving polynomial equations with machine-precision
          numerical stability. It pairs a Numba-accelerated CPU and optional
          CUDA GPU genetic algorithm with{" "}
          <strong>overflow-safe Aberth-Ehrlich refinement</strong> (and opt-in{" "}
          <strong>implicit Maehly deflation</strong> for pure-GA runs) to
          achieve 100% root recall verified up to degree 400 and outperform{" "}
          <code>numpy.roots</code> on ill-conditioned polynomials.
        </p>
        <p>
          The core of the library is the <code>Function</code> class,
          representing a polynomial of the form c<sub>0</sub>x<sup>n</sup> + c
          <sub>1</sub>x<sup>n-1</sup> + ... + c<sub>n</sub> with integer,
          floating-point, or complex coefficients. PolySolve ships PEP 561 type
          hints (<code>py.typed</code>), a <code>GAOptions</code> alias,{" "}
          <code>polysolve.__version__</code>, and supports Python 3.10 through
          3.14.
        </p>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Upgrading from v0.9.x</h2>
        <ul>
          <li>
            <strong className="text-destructive">Breaking:</strong> Removed
            deprecated <code>GA_Options.min_range</code>,{" "}
            <code>GA_Options.max_range</code>, and{" "}
            <code>Function.differential()</code> (use <code>derivative()</code>
            ).
          </li>
          <li>
            <strong className="text-destructive">Breaking:</strong>{" "}
            <code>Function.coefficients</code> is now a read-only NumPy array
            view so it cannot desync from the internal polynomial
            representation.
          </li>
          <li>
            <strong>Formatting:</strong> <code>Function.__str__()</code> prints
            in descending power order (<code>2x^2 - 3x - 5</code>), and{" "}
            <code>repr()</code> is reconstructible (
            <code>Function(2, [2.0, -3.0, -5.0])</code>).
          </li>
          <li>
            <strong>New APIs:</strong> <code>Function([2, -3, -5])</code>,{" "}
            <code>Function.from_coefficients(...)</code>, <code>GAOptions</code>
            , <code>polysolve.__version__</code>, <code>GA_Options.polish</code>{" "}
            (default <code>True</code>), <code>GA_Options.deflate</code>{" "}
            (default <code>False</code>), <code>f(x)</code>, <code>-f</code>,{" "}
            <code>+f</code>, <code>f ** n</code>, and scalar <code>+</code> /{" "}
            <code>-</code>.
          </li>
        </ul>
      </section>

      <DocsPagination />
    </div>
  );
}
