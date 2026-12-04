"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Balancer } from "react-wrap-balancer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle, AlertCircle, Check, Copy } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type GaOptionKey =
  | "find_complex"
  | "num_of_generations"
  | "data_size"
  | "mutation_strength"
  | "elite_ratio"
  | "crossover_ratio"
  | "mutation_ratio"
  | "selection_percentile"
  | "blend_alpha"
  | "root_precision";

type PolynomialInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
  placeholder?: string;
  formattedValue: string;
};

const PRESETS = [
  { label: "Quadratic (real roots)", coeffs: "2, -3, -5", findComplex: false },
  { label: "Complex roots (x^2 + 1)", coeffs: "1, 0, 1", findComplex: true },
  { label: "Cubic (roots 1, 2, 3)", coeffs: "1, -6, 11, -6", findComplex: false },
  { label: "Quartic (roots -2, -1, 1, 2)", coeffs: "1, 0, -5, 0, 4", findComplex: false },
];

const PolynomialInput = ({
  id,
  label,
  value,
  onChange,
  disabled,
  placeholder = "e.g., 2, -3, -5",
  formattedValue,
}: PolynomialInputProps) => (
  <div className="space-y-2.5">
    <Label htmlFor={id} className="type-sm font-medium text-foreground">
      {label}
    </Label>
    <Input
      id={id}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      className="h-11 font-mono type-sm bg-card"
    />
    {formattedValue && (
      <div className="rounded-md border border-border bg-secondary/60 px-3.5 py-2.5 font-mono type-sm text-foreground">
        <Balancer>f(x) = {formattedValue}</Balancer>
      </div>
    )}
  </div>
);

/**
 * Interactive PolySolve computational workbench supporting root-finding,
 * evaluation, differentiation, and polynomial arithmetic via Web Worker.
 */
export default function DemoPage() {
  const [isCalculating, setIsCalculating] = useState(false);
  const [output, setOutput] = useState("Run an operation to inspect the result.");
  const [apiError, setApiError] = useState<string | null>(null);
  const [copiedResult, setCopiedResult] = useState(false);

  const [coeffs1, setCoeffs1] = useState("2, -3, -5");
  const [coeffs2, setCoeffs2] = useState("1, 1");
  const [xValue, setXValue] = useState("5");
  const [nValue, setNValue] = useState("2");

  const [formattedFunc1, setFormattedFunc1] = useState("");
  const [formattedFunc2, setFormattedFunc2] = useState("");

  const [gaOptions, setGaOptions] = useState<Record<GaOptionKey, string>>({
    find_complex: "false",
    num_of_generations: "10",
    data_size: "10000",
    mutation_strength: "0.01",
    elite_ratio: "0.05",
    crossover_ratio: "0.45",
    mutation_ratio: "0.40",
    selection_percentile: "0.66",
    blend_alpha: "0.5",
    root_precision: "2",
  });

  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    workerRef.current = new Worker("/api-worker.js");
    const onMessage = (event: MessageEvent) => {
      const { type, requestType, payload, id } = event.data;

      switch (type) {
        case "ready":
        case "result":
          setApiError(null);

          if (requestType === "format") {
            if (id === 1) setFormattedFunc1(payload);
            if (id === 2) setFormattedFunc2(payload);
            return;
          }

          let resultPrefix = "Result:";
          switch (requestType) {
            case "solve":
              resultPrefix = "Approximate roots:";
              break;
            case "evaluate":
              resultPrefix = "Evaluated y-value:";
              break;
            case "derivative":
              resultPrefix = "Derivative:";
              break;
            case "nth_derivative":
              resultPrefix = `${nValue}th derivative:`;
              break;
            case "add":
              resultPrefix = "Summed function:";
              break;
            case "multiply":
              resultPrefix = "Product function:";
              break;
          }
          setOutput(`${resultPrefix}\n${payload}`);
          setIsCalculating(false);
          break;
        case "error":
          if (payload === "Failed to fetch") {
            const errorMsg =
              "API connection error: the solver backend is offline or unreachable.";
            setApiError(errorMsg);
            setOutput("Calculation failed. Solver API is offline.");
          } else {
            setApiError(null);
            setOutput(`Error:\n${payload}`);
          }

          if (id === 1) setFormattedFunc1("");
          if (id === 2) setFormattedFunc2("");
          setIsCalculating(false);
          break;
      }
    };
    workerRef.current.addEventListener("message", onMessage);
    return () => workerRef.current?.terminate();
  }, [nValue]);

  useEffect(() => {
    const handler = setTimeout(() => {
      workerRef.current?.postMessage({ type: "format", payload: coeffs1, id: 1 });
    }, 350);
    return () => clearTimeout(handler);
  }, [coeffs1]);

  useEffect(() => {
    const handler = setTimeout(() => {
      workerRef.current?.postMessage({ type: "format", payload: coeffs2, id: 2 });
    }, 350);
    return () => clearTimeout(handler);
  }, [coeffs2]);

  const handleGaOptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setGaOptions((prev) => ({
      ...prev,
      [name as GaOptionKey]: type === "checkbox" ? String(checked) : value,
    }));
  };

  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = PRESETS.find((p) => p.label === e.target.value);
    if (!selected) return;
    setCoeffs1(selected.coeffs);
    setGaOptions((prev) => ({
      ...prev,
      find_complex: String(selected.findComplex),
    }));
  };

  const runCalculation = (type: string) => {
    if (!workerRef.current) return;
    setIsCalculating(true);
    setOutput("Calculating...");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let payload: any = {};
    switch (type) {
      case "solve": {
        const optionsWithNumbers = Object.fromEntries(
          Object.entries(gaOptions).map(([key, value]) => {
            if (key === "find_complex") return [key, value === "true"];
            return [key, parseFloat(value) || 0];
          })
        );
        payload = { coeffs: coeffs1, options: optionsWithNumbers };
        break;
      }
      case "evaluate":
        payload = { coeffs: coeffs1, xVal: xValue };
        break;
      case "nth_derivative":
        payload = { coeffs: coeffs1, n: nValue };
        break;
      case "add":
      case "multiply":
        payload = { coeffs1, coeffs2 };
        break;
      case "derivative":
        payload = { coeffs: coeffs1 };
        break;
    }

    workerRef.current.postMessage({ type, payload });
  };

  const handleCopyResult = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const isButtonDisabled = isCalculating;

  const gaOptionsList: {
    name: GaOptionKey;
    label: string;
    description: string;
    type?: string;
  }[] = [
    {
      name: "find_complex",
      label: "Find complex roots",
      description:
        "Enable to search for complex roots in addition to real roots.",
      type: "checkbox",
    },
    {
      name: "num_of_generations",
      label: "Generations",
      description: "The number of iterations the algorithm will run.",
    },
    {
      name: "data_size",
      label: "Population size",
      description: "Total candidate solutions evaluated in each generation.",
    },
    {
      name: "mutation_strength",
      label: "Mutation strength",
      description:
        "Scale factor (for example, 0.01 for 1%) applied when mutating candidates.",
    },
    {
      name: "elite_ratio",
      label: "Elite ratio",
      description:
        "Fraction of top solutions carried over unchanged into the next generation.",
    },
    {
      name: "crossover_ratio",
      label: "Crossover ratio",
      description:
        "Fraction of the next generation produced by breeding parent solutions.",
    },
    {
      name: "mutation_ratio",
      label: "Mutation ratio",
      description:
        "Fraction of the next generation produced through mutation.",
    },
    {
      name: "selection_percentile",
      label: "Selection percentile",
      description:
        "Top share of solutions eligible for the crossover parent pool. Higher values help locate all roots.",
    },
    {
      name: "blend_alpha",
      label: "Blend alpha (BLX-α)",
      description:
        "Crossover expansion factor. 0.0 disables expansion; 0.5 expands by 50% for broader exploration.",
    },
    {
      name: "root_precision",
      label: "Root precision",
      description:
        "Decimal places to round roots to. Values above 15 are not recommended due to float64 limits.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 pt-24 pb-20">
      <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.035em] text-foreground">
            Live solver
          </h1>
          <p className="type-body text-muted-foreground">
            Enter comma-separated coefficients from highest degree to constant
            term.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="preset-select"
            className="type-sm font-medium text-muted-foreground whitespace-nowrap"
          >
            Load example
          </label>
          <select
            id="preset-select"
            defaultValue=""
            onChange={handlePresetChange}
            className="h-9 rounded-md border border-input bg-card px-3 type-sm text-foreground outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <option value="" disabled>
              Select a polynomial
            </option>
            {PRESETS.map((preset) => (
              <option key={preset.label} value={preset.label}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {apiError && (
        <Alert variant="destructive" className="mt-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Server error</AlertTitle>
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Workbench */}
        <div className="rounded-xl border border-border bg-card p-6 lg:col-span-7">
          <Tabs defaultValue="roots" className="w-full">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-secondary p-1 sm:grid-cols-3">
              <TabsTrigger value="roots" className="py-2">
                Find roots
              </TabsTrigger>
              <TabsTrigger value="evaluate" className="py-2">
                Evaluate at x
              </TabsTrigger>
              <TabsTrigger value="derivative" className="py-2">
                Derivative
              </TabsTrigger>
              <TabsTrigger value="nth_derivative" className="py-2">
                Nth derivative
              </TabsTrigger>
              <TabsTrigger value="add" className="py-2">
                Add
              </TabsTrigger>
              <TabsTrigger value="multiply" className="py-2">
                Multiply
              </TabsTrigger>
            </TabsList>

            <TabsContent value="roots" className="mt-6 space-y-5">
              <PolynomialInput
                id="coeffs-roots"
                label="Polynomial coefficients"
                value={coeffs1}
                onChange={(e) => setCoeffs1(e.target.value)}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
              />

              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="ga-options" className="border-border">
                  <AccordionTrigger className="type-sm font-semibold text-foreground hover:no-underline">
                    Advanced genetic algorithm options
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="grid grid-cols-1 gap-4 pt-3 sm:grid-cols-2">
                      {gaOptionsList.map((opt) => (
                        <div key={opt.name} className="space-y-1.5">
                          <Label
                            htmlFor={opt.name}
                            className="flex items-center gap-1.5 type-sm text-foreground"
                          >
                            {opt.label}
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p className="type-sm">{opt.description}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </Label>
                          {opt.type === "checkbox" ? (
                            <label className="flex h-10 cursor-pointer items-center gap-2.5 type-sm text-muted-foreground">
                              <input
                                type="checkbox"
                                id={opt.name}
                                name={opt.name}
                                checked={gaOptions[opt.name] === "true"}
                                onChange={handleGaOptionChange}
                                disabled={isButtonDisabled}
                                className="h-4 w-4 rounded accent-primary"
                              />
                              <span>Search complex plane</span>
                            </label>
                          ) : (
                            <Input
                              id={opt.name}
                              name={opt.name}
                              type="number"
                              value={gaOptions[opt.name]}
                              onChange={handleGaOptionChange}
                              disabled={isButtonDisabled}
                              className="h-10 font-mono type-sm"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 type-sm text-muted-foreground">
                      Higher root precision requires larger generation counts and
                      populations. Keep precision between 2 and 3 for fast demo
                      responses, and below 15 for float64 stability.
                    </p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              <Button
                size="lg"
                onClick={() => runCalculation("solve")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Find roots"}
              </Button>
            </TabsContent>

            <TabsContent value="evaluate" className="mt-6 space-y-5">
              <PolynomialInput
                id="coeffs-eval"
                label="Polynomial coefficients"
                value={coeffs1}
                onChange={(e) => setCoeffs1(e.target.value)}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
              />
              <div className="space-y-2">
                <Label htmlFor="x-val" className="type-sm font-medium">
                  Value of x
                </Label>
                <Input
                  id="x-val"
                  value={xValue}
                  onChange={(e) => setXValue(e.target.value)}
                  disabled={isButtonDisabled}
                  className="h-11 font-mono type-sm"
                />
              </div>
              <Button
                size="lg"
                onClick={() => runCalculation("evaluate")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Evaluate"}
              </Button>
            </TabsContent>

            <TabsContent value="derivative" className="mt-6 space-y-5">
              <PolynomialInput
                id="coeffs-deriv"
                label="Polynomial coefficients"
                value={coeffs1}
                onChange={(e) => setCoeffs1(e.target.value)}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
              />
              <Button
                size="lg"
                onClick={() => runCalculation("derivative")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Calculate derivative"}
              </Button>
            </TabsContent>

            <TabsContent value="nth_derivative" className="mt-6 space-y-5">
              <PolynomialInput
                id="coeffs-nth"
                label="Polynomial coefficients"
                value={coeffs1}
                onChange={(e) => setCoeffs1(e.target.value)}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
              />
              <div className="space-y-2">
                <Label htmlFor="n-val" className="type-sm font-medium">
                  Derivative order n
                </Label>
                <Input
                  id="n-val"
                  type="number"
                  value={nValue}
                  onChange={(e) => setNValue(e.target.value)}
                  disabled={isButtonDisabled}
                  className="h-11 font-mono type-sm"
                />
              </div>
              <Button
                size="lg"
                onClick={() => runCalculation("nth_derivative")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Calculate nth derivative"}
              </Button>
            </TabsContent>

            <TabsContent value="add" className="mt-6 space-y-5">
              <PolynomialInput
                id="coeffs-add1"
                label="First polynomial (f1)"
                value={coeffs1}
                onChange={(e) => setCoeffs1(e.target.value)}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
              />
              <PolynomialInput
                id="coeffs-add2"
                label="Second polynomial (f2)"
                value={coeffs2}
                onChange={(e) => setCoeffs2(e.target.value)}
                disabled={isButtonDisabled}
                placeholder="e.g., 1, 1"
                formattedValue={formattedFunc2}
              />
              <Button
                size="lg"
                onClick={() => runCalculation("add")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Add f1 + f2"}
              </Button>
            </TabsContent>

            <TabsContent value="multiply" className="mt-6 space-y-5">
              <PolynomialInput
                id="coeffs-mul1"
                label="First polynomial (f1)"
                value={coeffs1}
                onChange={(e) => setCoeffs1(e.target.value)}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
              />
              <PolynomialInput
                id="coeffs-mul2"
                label="Second polynomial (f2)"
                value={coeffs2}
                onChange={(e) => setCoeffs2(e.target.value)}
                disabled={isButtonDisabled}
                placeholder="e.g., 1, 1"
                formattedValue={formattedFunc2}
              />
              <Button
                size="lg"
                onClick={() => runCalculation("multiply")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Multiply f1 * f2"}
              </Button>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Output Console */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-border bg-[#0b1324] text-[#eef3fb]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <h2 className="type-sm font-semibold text-white">Solver output</h2>
              <button
                type="button"
                onClick={handleCopyResult}
                className="inline-flex items-center gap-1.5 rounded px-2 py-1 type-sm font-medium text-slate-300 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Copy solver output"
              >
                {copiedResult ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-4 p-5">
              <pre className="min-h-[160px] whitespace-pre-wrap break-words font-mono type-sm leading-relaxed text-emerald-300">
                <code>{output}</code>
              </pre>

              <div className="border-t border-white/10 pt-4">
                <p className="type-sm text-slate-400">
                  Tip: Coefficient order starts from the highest degree. For
                  example, <code className="font-mono text-slate-200">2, -3, -5</code>{" "}
                  represents <code className="font-mono text-slate-200">2x^2 - 3x - 5</code>.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
