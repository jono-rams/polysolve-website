import { DocsPagination } from "@/components/DocsPagination";
import CodeBlock from "@/components/CodeBlock";

export default function CudaPage() {
  return (
    <div className="space-y-8">
      <h1>CUDA Acceleration</h1>

      <section className="space-y-4">
        <p>
          Pass <code>use_cuda=True</code> to offload genetic algorithm fitness
          evaluation to an NVIDIA GPU via CuPy. At large population sizes (
          <code>data_size=500_000</code>), CUDA delivers{" "}
          <strong>6x to 11x speedup</strong> over the Numba CPU backend.
        </p>
        <CodeBlock language="python">
          {`import numpy as np
from polysolve import Function, GAOptions

coeffs = np.random.default_rng(42).uniform(-1.0, 1.0, size=101)
poly = Function(coeffs)

opts = GAOptions(
    data_size=500_000,
    num_of_generations=25,
    root_precision=12,
    find_complex=True,
    polish=True,
)

roots = poly.get_roots(options=opts, use_cuda=True)`}
        </CodeBlock>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Kernel design and fallback behavior</h2>
        <ul>
          <li>
            <strong>Hardened runtime detection:</strong> Checks both{" "}
            <code>import cupy</code> and <code>cupy.cuda.is_available()</code>.
            When no usable GPU is present, PolySolve emits a{" "}
            <code>UserWarning</code> and falls back to the Numba CPU solver.
          </li>
          <li>
            <strong>Dynamic shared memory with global fallback:</strong>{" "}
            Polynomial coefficients are cached in GPU shared memory when they
            fit within <code>MaxSharedMemoryPerBlock</code>, automatically
            falling back to global memory kernels for very high degrees.
          </li>
          <li>
            <strong>SoA complex buffers and implicit deflation:</strong> Complex
            candidates use split real/imaginary arrays on the GPU, and opt-in
            Maehly deflation (<code>polish=False, deflate=True</code>) runs
            directly inside dedicated CUDA fitness kernels.
          </li>
        </ul>
      </section>

      <DocsPagination />
    </div>
  );
}
