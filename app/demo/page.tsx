"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { trackDemoCalculation } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type OperationId =
  | "roots"
  | "evaluate"
  | "derivative"
  | "nth_derivative"
  | "add"
  | "multiply";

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
  presetControl?: React.ReactNode;
};

const OPERATIONS: { id: OperationId; label: string }[] = [
  { id: "roots", label: "Find roots" },
  { id: "evaluate", label: "Evaluate at x" },
  { id: "derivative", label: "Derivative" },
  { id: "nth_derivative", label: "Nth derivative" },
  { id: "add", label: "Add" },
  { id: "multiply", label: "Multiply" },
];

const OPERATION_IDS = new Set<string>(OPERATIONS.map((o) => o.id));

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
  presetControl,
}: PolynomialInputProps) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between gap-2">
      <Label htmlFor={id} className="type-sm font-medium text-foreground">
        {label}
      </Label>
      {presetControl}
    </div>
    <Input
      id={id}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      className="h-10 bg-card font-mono type-sm"
    />
    {formattedValue && (
      <p className="font-mono type-sm text-muted-foreground">
        <Balancer>f(x) = {formattedValue}</Balancer>
      </p>
    )}
  </div>
);

/**
 * Interactive PolySolve computational workbench supporting root-finding,
 * evaluation, differentiation, and polynomial arithmetic via Web Worker.
 */
export default function DemoPage() {
  const [activeOp, setActiveOp] = useState<OperationId>("roots");
  const [selectedPreset, setSelectedPreset] = useState<string>("");
  const [isCalculating, setIsCalculating] = useState(false);
  const [output, setOutput] = useState("Run an operation to view the result.");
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
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Hydrate operation tab from URL query (?op=...) on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const op = params.get("op");
    if (op && OPERATION_IDS.has(op)) {
      setActiveOp(op as OperationId);
    }
  }, []);

  const selectOperation = (op: OperationId) => {
    setActiveOp(op);
    const url = new URL(window.location.href);
    url.searchParams.set("op", op);
    window.history.replaceState({}, "", url.toString());
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % OPERATIONS.length;
    if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + OPERATIONS.length) % OPERATIONS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = OPERATIONS.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextOp = OPERATIONS[nextIndex];
    selectOperation(nextOp.id);
    const el = tabRefs.current[nextIndex];
    el?.focus();
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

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
    const label = e.target.value;
    setSelectedPreset(label);
    const selected = PRESETS.find((p) => p.label === label);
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
    trackDemoCalculation(type);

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
        "Search the complex plane in addition to real roots.",
      type: "checkbox",
    },
    {
      name: "num_of_generations",
      label: "Generations",
      description: "Number of iterations the genetic algorithm runs.",
    },
    {
      name: "data_size",
      label: "Population size",
      description: "Candidate solutions evaluated in each generation.",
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
        "Fraction of top solutions carried unchanged into the next generation.",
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
        "Top share of solutions eligible for the crossover parent pool.",
    },
    {
      name: "blend_alpha",
      label: "Blend alpha (BLX-α)",
      description:
        "Crossover expansion factor. 0.0 disables expansion; 0.5 expands by 50%.",
    },
    {
      name: "root_precision",
      label: "Root precision",
      description:
        "Decimal places to round roots to. Keep between 2 and 3 for fast demo responses, and at most 15 for float64 stability.",
    },
  ];

  const presetControl = (
    <select
      aria-label="Load example polynomial"
      value={selectedPreset}
      onChange={handlePresetChange}
      className="h-8 max-w-[168px] shrink-0 rounded-md border border-input bg-card px-2.5 type-sm text-foreground outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 sm:max-w-none"
    >
      <option value="">Load example</option>
      {PRESETS.map((preset) => (
        <option key={preset.label} value={preset.label}>
          {preset.label}
        </option>
      ))}
    </select>
  );

  return (
    <div className="mx-auto max-w-6xl px-6 pt-24 pb-20">
      <div className="space-y-1.5 pb-6">
        <h1 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.03em] text-foreground">
          Live solver
        </h1>
        <p className="type-body text-muted-foreground">
          Enter comma-separated coefficients from highest degree to constant
          term.
        </p>
      </div>

      {apiError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Server error</AlertTitle>
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      {/* Single-row operation tabs synced to ?op= */}
      <div
        role="tablist"
        aria-label="Polynomial operations"
        className="tab-scroller flex flex-nowrap gap-6 overflow-x-auto border-b border-border"
      >
        {OPERATIONS.map((op, index) => {
          const isSelected = op.id === activeOp;
          return (
            <button
              key={op.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`op-tab-${op.id}`}
              role="tab"
              type="button"
              tabIndex={isSelected ? 0 : -1}
              aria-selected={isSelected}
              onClick={() => selectOperation(op.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={cn(
                "relative shrink-0 whitespace-nowrap pb-3 type-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {op.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Workbench — flat layout, zero outer card cage */}
        <div
          role="tabpanel"
          aria-labelledby={`op-tab-${activeOp}`}
          className="space-y-6 lg:col-span-7"
        >
          {activeOp === "roots" && (
            <>
              <PolynomialInput
                id="coeffs-roots"
                label="Polynomial coefficients"
                value={coeffs1}
                onChange={(e) => {
                  setCoeffs1(e.target.value);
                  setSelectedPreset("");
                }}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
                presetControl={presetControl}
              />

              <TooltipProvider>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="ga-options" className="border-border">
                    <AccordionTrigger className="py-3 type-sm font-semibold text-foreground hover:no-underline">
                      Genetic algorithm options
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                        {gaOptionsList.map((opt) => (
                          <div key={opt.name} className="space-y-1.5">
                            {opt.type === "checkbox" ? (
                              <div className="flex h-10 items-center gap-2.5 sm:pt-5">
                                <input
                                  type="checkbox"
                                  id={opt.name}
                                  name={opt.name}
                                  checked={gaOptions[opt.name] === "true"}
                                  onChange={handleGaOptionChange}
                                  disabled={isButtonDisabled}
                                  className="h-4 w-4 rounded accent-primary"
                                />
                                <Label
                                  htmlFor={opt.name}
                                  className="cursor-pointer type-sm font-medium text-foreground"
                                >
                                  {opt.label}
                                </Label>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      type="button"
                                      aria-label={`About ${opt.label}`}
                                      className="rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                      <HelpCircle className="h-3.5 w-3.5" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-xs">
                                    <p className="type-sm">{opt.description}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center gap-1.5">
                                  <Label
                                    htmlFor={opt.name}
                                    className="type-sm text-foreground"
                                  >
                                    {opt.label}
                                  </Label>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <button
                                        type="button"
                                        aria-label={`About ${opt.label}`}
                                        className="rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                      >
                                        <HelpCircle className="h-3.5 w-3.5" />
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent className="max-w-xs">
                                      <p className="type-sm">{opt.description}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                <Input
                                  id={opt.name}
                                  name={opt.name}
                                  type="number"
                                  value={gaOptions[opt.name]}
                                  onChange={handleGaOptionChange}
                                  disabled={isButtonDisabled}
                                  className="h-10 bg-card font-mono type-sm"
                                />
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </TooltipProvider>

              <Button
                size="lg"
                onClick={() => runCalculation("solve")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Find roots"}
              </Button>
            </>
          )}

          {activeOp === "evaluate" && (
            <>
              <PolynomialInput
                id="coeffs-eval"
                label="Polynomial coefficients"
                value={coeffs1}
                onChange={(e) => {
                  setCoeffs1(e.target.value);
                  setSelectedPreset("");
                }}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
                presetControl={presetControl}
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
                  className="h-10 bg-card font-mono type-sm"
                />
              </div>
              <Button
                size="lg"
                onClick={() => runCalculation("evaluate")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Evaluate polynomial"}
              </Button>
            </>
          )}

          {activeOp === "derivative" && (
            <>
              <PolynomialInput
                id="coeffs-deriv"
                label="Polynomial coefficients"
                value={coeffs1}
                onChange={(e) => {
                  setCoeffs1(e.target.value);
                  setSelectedPreset("");
                }}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
                presetControl={presetControl}
              />
              <Button
                size="lg"
                onClick={() => runCalculation("derivative")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Compute derivative"}
              </Button>
            </>
          )}

          {activeOp === "nth_derivative" && (
            <>
              <PolynomialInput
                id="coeffs-nth"
                label="Polynomial coefficients"
                value={coeffs1}
                onChange={(e) => {
                  setCoeffs1(e.target.value);
                  setSelectedPreset("");
                }}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
                presetControl={presetControl}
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
                  className="h-10 bg-card font-mono type-sm"
                />
              </div>
              <Button
                size="lg"
                onClick={() => runCalculation("nth_derivative")}
                disabled={isButtonDisabled}
                className="w-full sm:w-auto"
              >
                {isCalculating ? "Calculating..." : "Compute nth derivative"}
              </Button>
            </>
          )}

          {activeOp === "add" && (
            <>
              <PolynomialInput
                id="coeffs-add1"
                label="First polynomial (f1)"
                value={coeffs1}
                onChange={(e) => {
                  setCoeffs1(e.target.value);
                  setSelectedPreset("");
                }}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
                presetControl={presetControl}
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
                {isCalculating ? "Calculating..." : "Add polynomials"}
              </Button>
            </>
          )}

          {activeOp === "multiply" && (
            <>
              <PolynomialInput
                id="coeffs-mul1"
                label="First polynomial (f1)"
                value={coeffs1}
                onChange={(e) => {
                  setCoeffs1(e.target.value);
                  setSelectedPreset("");
                }}
                disabled={isButtonDisabled}
                formattedValue={formattedFunc1}
                presetControl={presetControl}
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
                {isCalculating ? "Calculating..." : "Multiply polynomials"}
              </Button>
            </>
          )}
        </div>

        {/* Right Output Console */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="overflow-hidden rounded-lg bg-[#0c1220] text-[#eef2f8] dark:border dark:border-border">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <h2 className="type-sm font-medium text-slate-300">Output</h2>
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

            <pre className="min-h-[180px] whitespace-pre-wrap break-words p-4 font-mono type-sm leading-relaxed text-emerald-300">
              <code>{output}</code>
            </pre>
          </div>
        </aside>
      </div>
    </div>
  );
}
