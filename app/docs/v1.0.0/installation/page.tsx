import { DocsPagination } from "@/components/DocsPagination";
import CodeBlock from "@/components/CodeBlock";

export default function InstallationPage() {
  return (
    <div className="space-y-8">
      <h1>Installation</h1>

      <section className="space-y-4">
        <h2>Standard installation</h2>
        <p>
          Install from PyPI using pip. Requires Python 3.10 through 3.14,{" "}
          <code>numpy&gt;=2.0</code>, and <code>numba&gt;=0.60</code>.
        </p>
        <CodeBlock language="shell">pip install polysolve</CodeBlock>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>CUDA acceleration</h2>
        <p>
          Requires an NVIDIA GPU with CUDA 12 support. The extra installs{" "}
          <code>cupy-cuda12x[ctk]</code> with the toolkit libraries bundled.
        </p>
        <CodeBlock language="shell">
          {`pip install "polysolve[cuda12]"`}
        </CodeBlock>
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h2>Verify version</h2>
        <CodeBlock language="python">
          {`import polysolve

print(polysolve.__version__)  # 1.0.0`}
        </CodeBlock>
      </section>

      <DocsPagination />
    </div>
  );
}
