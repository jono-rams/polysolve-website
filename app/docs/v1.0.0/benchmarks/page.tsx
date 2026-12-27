import Image from "next/image";
import { DocsPagination } from "@/components/DocsPagination";

const REAL_ROWS = [
  ["3", "0.00010s", "0.987s", "0.089s (11.1x)", "1.82e-16", "4.95e-17", "4.41e-17", "100%"],
  ["5", "0.00008s", "0.936s", "0.124s (7.5x)", "5.34e-16", "8.16e-17", "9.11e-17", "100%"],
  ["10", "0.00007s", "0.941s", "0.144s (6.6x)", "7.95e-16", "5.66e-17", "6.03e-17", "100%"],
  ["20", "0.00012s", "0.942s", "0.156s (6.1x)", "1.05e-15", "9.73e-17", "8.42e-17", "100%"],
  ["40", "0.00028s", "0.959s", "0.131s (7.3x)", "1.72e-15", "1.07e-16", "1.03e-16", "100%"],
  ["60", "0.00040s", "1.034s", "0.163s (6.3x)", "2.17e-15", "1.08e-16", "1.16e-16", "100%"],
  ["80", "0.00162s", "1.103s", "0.160s (6.9x)", "4.02e-15", "1.50e-16", "1.48e-16", "100%"],
  ["100", "0.00224s", "1.151s", "0.148s (7.8x)", "4.50e-15", "1.51e-16", "1.54e-16", "100%"],
] as const;

const COMPLEX_ROWS = [
  ["3", "0.00007s", "0.922s", "0.137s (6.7x)", "4.56e-16", "7.41e-17", "1.02e-16", "100%"],
  ["5", "0.00007s", "0.899s", "0.122s (7.4x)", "4.65e-16", "6.82e-17", "6.37e-17", "100%"],
  ["10", "0.00010s", "0.892s", "0.132s (6.8x)", "1.03e-15", "8.69e-17", "8.99e-17", "100%"],
  ["20", "0.00016s", "0.898s", "0.126s (7.1x)", "1.42e-15", "1.15e-16", "1.09e-16", "100%"],
  ["40", "0.00048s", "0.957s", "0.153s (6.3x)", "2.57e-15", "1.36e-16", "1.36e-16", "100%"],
  ["60", "0.00100s", "1.016s", "0.133s (7.6x)", "3.39e-15", "1.46e-16", "1.42e-16", "100%"],
  ["80", "0.00357s", "1.069s", "0.181s (5.9x)", "6.58e-15", "1.64e-16", "1.68e-16", "100%"],
  ["100", "0.00444s", "1.152s", "0.174s (6.6x)", "6.85e-15", "1.77e-16", "1.75e-16", "100%"],
] as const;

const STABILITY_ROWS = [
  ["Tiny c0=1e-12 (deg 30)", "1.16e-10", "9.22e-17", "1,256,033x better", "100%"],
  ["Tiny c0=1e-12 (deg 50)", "1.58e-10", "1.62e-16", "974,231x better", "100%"],
  ["Wide scale 1e-12..1e12 (deg 6)", "6.90e-09", "2.92e-17", "235,991,495x better", "100%"],
  ["Wilkinson-15 (deg 15)", "7.94e-17", "2.15e-17", "3.7x better", "100%"],
  ["Chebyshev T_40 (deg 40)", "3.84e-13", "2.20e-17", "17,439x better", "100%"],
  ["Complex tiny c0=1e-12 (deg 50)", "3.33e-11", "1.38e-16", "240,922x better", "100%"],
  ["High-degree real (deg 100, 5x avg)", "4.42e-15", "1.45e-16", "30.4x better", "100%"],
  ["High-degree complex (deg 100, 5x avg)", "7.10e-15", "1.93e-16", "36.9x better", "100%"],
] as const;

const REAL_ROOTS_ROWS = [
  ["Wilkinson-10", "10/10", "10/10", "10/10", "4.19e-09", "3.30e-10", "3.02e-16", "1.95e-17"],
  ["Wilkinson-15", "15/15", "15/15", "15/15", "4.87e-06", "1.06e-06", "7.94e-17", "2.14e-17"],
  ["Equispaced-12", "12/12", "12/12", "12/12", "1.13e-13", "1.03e-13", "1.71e-16", "2.10e-17"],
  ["Chebyshev T_20", "20/20", "20/20", "20/20", "2.52e-11", "4.95e-12", "2.15e-15", "2.10e-17"],
  ["Chebyshev T_40", "40/40", "40/40", "40/40", "1.15e-04", "7.64e-05", "3.84e-13", "2.26e-17"],
  ["Mixed real + complex (deg 22)", "2/2", "2/2", "2/2", "3.55e-15", "0.00e+00", "7.08e-16", "0.00e+00"],
  ["Mixed real + complex (deg 52)", "2/2", "2/2", "2/2", "4.44e-15", "0.00e+00", "1.04e-15", "0.00e+00"],
] as const;

const EXTREME_ROWS = [
  ["100", "0.00454s", "0.356s", "0.173s (2.1x)", "4.50e-15", "1.56e-16", "100%"],
  ["150", "0.00823s", "0.297s", "0.167s (1.8x)", "7.49e-15", "1.67e-16", "100%"],
  ["200", "0.01288s", "0.221s", "0.148s (1.5x)", "8.53e-15", "1.84e-16", "100%"],
  ["300", "0.03473s", "0.345s", "0.239s (1.4x)", "1.14e-14", "2.09e-16", "100%"],
  ["400", "0.06544s", "0.358s", "0.202s (1.8x)", "1.58e-14", "2.42e-16", "100%"],
] as const;

const ABLATION_ROWS = [
  ["3", "3/3", "3.33e-01", "0.14s", "3/3", "3.33e-01", "0.14s", "3/3", "0.00e+00", "0.05s"],
  ["5", "3/5", "3.33e-01", "0.14s", "5/5", "2.00e-01", "0.25s", "5/5", "1.33e-17", "0.05s"],
  ["8", "7/8", "8.33e-08", "0.13s", "8/8", "7.29e-08", "0.27s", "8/8", "2.32e-17", "0.05s"],
  ["12", "9/12", "1.18e-07", "0.10s", "12/12", "8.89e-08", "0.32s", "12/12", "2.02e-17", "0.04s"],
  ["16", "30/16*", "1.41e-02", "0.12s", "30/16*", "1.41e-02", "0.12s", "16/16", "3.76e-17", "0.06s"],
] as const;

function ChartFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white p-3">
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={720}
        className="h-auto w-full object-contain"
      />
    </div>
  );
}

export default function BenchmarksPage() {
  return (
    <div className="space-y-10">
      <h1>Benchmarks</h1>

      <section className="space-y-4">
        <p>
          Comparison of PolySolve <code>v1.0.0</code> (Numba CPU and CUDA GPU)
          against <code>numpy.roots</code> across six reproducible suites.
          Primary accuracy is measured with overflow-safe{" "}
          <strong>Bini relative backward error</strong>, evaluated via the
          reciprocal polynomial Q(w) = w<sup>n</sup>P(1/w) whenever |z| &gt; 1.
        </p>

        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Component</th>
                <th>Specification</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>OS</td>
                <td>Windows 11</td>
              </tr>
              <tr>
                <td>Python</td>
                <td>3.12.12+</td>
              </tr>
              <tr>
                <td>CPU</td>
                <td>AMD64 Family 25 Model 97 Stepping 2 (AuthenticAMD)</td>
              </tr>
              <tr>
                <td>GPU</td>
                <td>NVIDIA GeForce RTX 4060 Ti</td>
              </tr>
              <tr>
                <td>Packages</td>
                <td>
                  <code>polysolve 1.0.0</code>, <code>numpy 2.5.3</code>,{" "}
                  <code>numba 0.67.0</code>, <code>cupy 13.6.0</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Real-coefficient polynomials (deg 3 to 100, 5x avg)</h2>
        <p>
          Population <code>500,000</code>, <code>25</code> generations,{" "}
          <code>root_precision=12</code>, <code>polish=True</code>.
        </p>
        <div className="overflow-x-auto">
          <table className="tabular-nums">
            <thead>
              <tr>
                <th>Degree</th>
                <th>NumPy time</th>
                <th>CPU time</th>
                <th>GPU time (speedup)</th>
                <th>NumPy Berr</th>
                <th>CPU Berr</th>
                <th>GPU Berr</th>
                <th>Recall</th>
              </tr>
            </thead>
            <tbody>
              {REAL_ROWS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, idx) => (
                    <td key={idx}>{idx >= 4 && idx <= 6 ? <code>{cell}</code> : cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-4">
          <ChartFrame
            src="/benchmark-accuracy-chart.png"
            alt="Real-coefficient polynomial Bini backward error chart comparing NumPy, PolySolve CPU, and PolySolve GPU from degree 3 to 100."
          />
          <ChartFrame
            src="/benchmark-speed-chart.png"
            alt="Real-coefficient polynomial runtime chart comparing NumPy, PolySolve CPU, and PolySolve GPU from degree 3 to 100."
          />
          <ChartFrame
            src="/benchmark-speedup-chart.png"
            alt="Real-coefficient polynomial CUDA GPU speedup chart from degree 3 to 100."
          />
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Complex-coefficient polynomials (deg 3 to 100, 5x avg)</h2>
        <p>
          Population <code>500,000</code>, <code>25</code> generations,{" "}
          <code>root_precision=12</code>, <code>polish=True</code>.
        </p>
        <div className="overflow-x-auto">
          <table className="tabular-nums">
            <thead>
              <tr>
                <th>Degree</th>
                <th>NumPy time</th>
                <th>CPU time</th>
                <th>GPU time (speedup)</th>
                <th>NumPy Berr</th>
                <th>CPU Berr</th>
                <th>GPU Berr</th>
                <th>Recall</th>
              </tr>
            </thead>
            <tbody>
              {COMPLEX_ROWS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, idx) => (
                    <td key={idx}>{idx >= 4 && idx <= 6 ? <code>{cell}</code> : cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-4">
          <ChartFrame
            src="/benchmark-complex-accuracy-chart.png"
            alt="Complex-coefficient polynomial Bini backward error chart comparing NumPy, PolySolve CPU, and PolySolve GPU from degree 3 to 100."
          />
          <ChartFrame
            src="/benchmark-complex-speed-chart.png"
            alt="Complex-coefficient polynomial runtime chart comparing NumPy, PolySolve CPU, and PolySolve GPU from degree 3 to 100."
          />
          <ChartFrame
            src="/benchmark-complex-speedup-chart.png"
            alt="Complex-coefficient polynomial CUDA GPU speedup chart from degree 3 to 100."
          />
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Numerical stability stress suite</h2>
        <p>
          Deterministic ill-conditioned polynomials where companion-matrix
          eigenvalues lose precision.
        </p>
        <div className="overflow-x-auto">
          <table className="tabular-nums">
            <thead>
              <tr>
                <th>Case</th>
                <th>NumPy Berr</th>
                <th>PolySolve CPU Berr</th>
                <th>Improvement</th>
                <th>Recall</th>
              </tr>
            </thead>
            <tbody>
              {STABILITY_ROWS.map((row) => (
                <tr key={row[0]}>
                  <td>{row[0]}</td>
                  <td>
                    <code>{row[1]}</code>
                  </td>
                  <td>
                    <code>{row[2]}</code>
                  </td>
                  <td>{row[3]}</td>
                  <td>{row[4]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ChartFrame
          src="/benchmark-stability-chart.png"
          alt="Numerical stability stress suite chart comparing Bini relative backward error between NumPy and PolySolve."
        />
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Ground-truth real roots (get_real_roots)</h2>
        <p>
          Known analytical real roots compared against real-filtered{" "}
          <code>np.roots()</code>.
        </p>
        <div className="overflow-x-auto">
          <table className="tabular-nums">
            <thead>
              <tr>
                <th>Case</th>
                <th>NP recall</th>
                <th>CPU recall</th>
                <th>GPU recall</th>
                <th>NP fwd err</th>
                <th>GPU fwd err</th>
                <th>NP Berr</th>
                <th>GPU Berr</th>
              </tr>
            </thead>
            <tbody>
              {REAL_ROOTS_ROWS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, idx) => (
                    <td key={idx}>{idx >= 4 ? <code>{cell}</code> : cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ChartFrame
          src="/benchmark-real-roots-chart.png"
          alt="Ground-truth real-root benchmark chart comparing forward and backward error across Wilkinson, Chebyshev, equispaced, and mixed polynomials."
        />
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Extreme high-degree scaling (deg 100 to 400, 3x avg)</h2>
        <p>
          Population <code>100,000</code>, <code>15</code> generations,{" "}
          <code>root_precision=12</code>, <code>polish=True</code>.
        </p>
        <div className="overflow-x-auto">
          <table className="tabular-nums">
            <thead>
              <tr>
                <th>Degree</th>
                <th>NumPy time</th>
                <th>CPU time</th>
                <th>GPU time (speedup)</th>
                <th>NumPy Berr</th>
                <th>GPU Berr</th>
                <th>Recall</th>
              </tr>
            </thead>
            <tbody>
              {EXTREME_ROWS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, idx) => (
                    <td key={idx}>{idx >= 4 && idx <= 5 ? <code>{cell}</code> : cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ChartFrame
          src="/benchmark-extreme-chart.png"
          alt="Extreme high-degree scaling chart from degree 100 to 400 comparing NumPy and PolySolve."
        />
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Solver architecture ablation (deg 3 to 16, GPU)</h2>
        <p>
          Equispaced real roots in <code>[-3, 3]</code> comparing Pure GA (
          <code>polish=False, deflate=False</code>), Pure GA with implicit
          Maehly deflation (<code>polish=False, deflate=True</code>), and Hybrid
          GA with Aberth-Ehrlich refinement (<code>polish=True</code>).
        </p>
        <div className="overflow-x-auto">
          <table className="tabular-nums">
            <thead>
              <tr>
                <th>Deg</th>
                <th>Pure GA</th>
                <th>Pure GA Berr</th>
                <th>Pure GA time</th>
                <th>Maehly</th>
                <th>Maehly Berr</th>
                <th>Maehly time</th>
                <th>Hybrid</th>
                <th>Hybrid Berr</th>
                <th>Hybrid time</th>
              </tr>
            </thead>
            <tbody>
              {ABLATION_ROWS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, idx) => (
                    <td key={idx}>
                      {idx === 2 || idx === 5 || idx === 8 ? <code>{cell}</code> : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="type-sm text-muted-foreground">
          * At degree 16, coarse <code>root_precision=2</code> raw GA thresholds
          admit spurious points in flat regions between roots. Hybrid GA with
          Aberth-Ehrlich avoids both missed roots and false positives.
        </p>
        <ChartFrame
          src="/benchmark-ablation-chart.png"
          alt="Solver architecture ablation chart comparing Pure GA, Maehly deflation, and Hybrid GA with Aberth-Ehrlich refinement."
        />
      </section>

      <DocsPagination />
    </div>
  );
}
