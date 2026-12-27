import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DocsPagination } from "@/components/DocsPagination";
import CodeBlock from "@/components/CodeBlock";

export default function InstallationPage() {
  return (
    <div className="space-y-8 prose prose-invert max-w-none">
      <h1 className="text-4xl font-bold">Installation</h1>
      <Card>
        <CardHeader>
          <CardTitle>2. Installation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <h3 className="font-semibold">Standard Installation</h3>
          <p>
            You can install the standard version of PolySolve from PyPI using
            pip (requires Python 3.10+ and numpy &gt;= 2.0):
          </p>
          <CodeBlock language="shell">pip install polysolve</CodeBlock>

          <h3 className="font-semibold">CUDA Accelerated Installation</h3>
          <p>
            Requires an NVIDIA GPU with CUDA 12 support. Installing the CUDA
            extra pulls in <code>cupy-cuda12x[ctk]</code> with the CUDA toolkit
            libraries bundled:
          </p>
          <CodeBlock language="shell">
            {`pip install "polysolve[cuda12]"`}
          </CodeBlock>
        </CardContent>
      </Card>
      <DocsPagination />
    </div>
  );
}

