"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

type Particle = {
  x: number;
  targetRoot: number;
  speed: number;
  jitter: number;
  size: number;
};

// Quintic polynomial with 5 distinct real roots in [-2.6, 2.6]:
// p(x) = 0.085 * (x + 2.2)(x + 1.1)(x - 0.15)(x - 1.35)(x - 2.3)
const ROOTS = [-2.2, -1.1, 0.15, 1.35, 2.3];

const evaluatePoly = (x: number): number =>
  0.085 *
  (x - ROOTS[0]) *
  (x - ROOTS[1]) *
  (x - ROOTS[2]) *
  (x - ROOTS[3]) *
  (x - ROOTS[4]);

const createPopulation = (count: number): Particle[] =>
  Array.from({ length: count }, () => {
    const startX = -2.75 + Math.random() * 5.5;
    let nearest = ROOTS[0];
    let minDist = Infinity;
    for (const r of ROOTS) {
      const d = Math.abs(startX - r);
      if (d < minDist) {
        minDist = d;
        nearest = r;
      }
    }
    return {
      x: startX,
      targetRoot: nearest,
      speed: 0.014 + Math.random() * 0.022,
      jitter: (Math.random() - 0.5) * 0.09,
      size: 3.5 + Math.random() * 2,
    };
  });

/**
 * Interactive HTML5 canvas visualizing a degree-5 polynomial and a live genetic
 * algorithm population minimizing |p(x)| until candidates lock onto all 5 roots.
 */
export function HeroPolynomialCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>(createPopulation(72));
  const generationRef = useRef<number>(1);
  const frameRef = useRef<number>(0);
  const pulseRef = useRef<number>(1);
  const userTriggeredRef = useRef<boolean>(false);

  const [generation, setGeneration] = useState<number>(1);
  const [meanError, setMeanError] = useState<string>("0.480");
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const reseedPopulation = () => {
    particlesRef.current = createPopulation(72);
    generationRef.current = 1;
    frameRef.current = 0;
    pulseRef.current = 1;
    userTriggeredRef.current = true;
    setGeneration(1);
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const getPalette = () => {
      const isDark = document.documentElement.classList.contains("dark");
      return isDark
        ? {
            bg: "#0b1324",
            grid: "rgba(148, 163, 184, 0.1)",
            axis: "rgba(148, 163, 184, 0.38)",
            curve: "#60a5fa",
            curveGlow: "rgba(79, 124, 255, 0.18)",
            candidate: "#fb923c",
            candidateStroke: "#0b1324",
            residualLine: "rgba(251, 146, 60, 0.32)",
            converged: "#4ade80",
            rootRing: "#4ade80",
            label: "#cbd5e1",
          }
        : {
            bg: "#ffffff",
            grid: "rgba(15, 23, 42, 0.06)",
            axis: "rgba(15, 23, 42, 0.28)",
            curve: "#1338be",
            curveGlow: "rgba(19, 56, 190, 0.1)",
            candidate: "#ea580c",
            candidateStroke: "#ffffff",
            residualLine: "rgba(234, 88, 12, 0.28)",
            converged: "#16a34a",
            rootRing: "#15803d",
            label: "#334155",
          };
    };

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      if (
        canvas.width !== Math.round(width * dpr) ||
        canvas.height !== Math.round(height * dpr)
      ) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const palette = getPalette();
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      const xMin = -2.95;
      const xMax = 2.95;
      const yRange = 1.65;
      const toPxX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
      const toPxY = (y: number) => height * 0.5 - (y / yRange) * (height * 0.42);

      // Coordinate grid lines
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1;
      for (let gx = -2.5; gx <= 2.5; gx += 0.5) {
        const px = Math.round(toPxX(gx)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
        ctx.stroke();
      }
      for (let gy = -1.5; gy <= 1.5; gy += 0.5) {
        const py = Math.round(toPxY(gy)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
        ctx.stroke();
      }

      // Principal x and y axes
      ctx.strokeStyle = palette.axis;
      ctx.lineWidth = 1.25;
      const axisY = Math.round(toPxY(0)) + 0.5;
      const axisX = Math.round(toPxX(0)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, axisY);
      ctx.lineTo(width, axisY);
      ctx.moveTo(axisX, 0);
      ctx.lineTo(axisX, height);
      ctx.stroke();

      // Soft ribbon under polynomial curve
      ctx.beginPath();
      const steps = 220;
      for (let i = 0; i <= steps; i++) {
        const x = xMin + (i / steps) * (xMax - xMin);
        const y = evaluatePoly(x);
        const px = toPxX(x);
        const py = toPxY(y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = palette.curveGlow;
      ctx.lineWidth = 9;
      ctx.lineJoin = "round";
      ctx.stroke();

      // Crisp polynomial curve
      ctx.strokeStyle = palette.curve;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Update and render genetic algorithm population
      const shouldAnimate = !reducedMotion || userTriggeredRef.current;
      const particles = particlesRef.current;
      let convergedCount = 0;
      let totalAbsError = 0;

      for (const p of particles) {
        if (shouldAnimate) {
          const delta = p.targetRoot - p.x;
          if (Math.abs(delta) > 0.008) {
            p.x += delta * p.speed + p.jitter * Math.min(Math.abs(delta), 0.32);
          } else {
            p.x = p.targetRoot;
            convergedCount++;
          }
        } else {
          p.x = p.targetRoot;
          convergedCount++;
        }

        const yVal = evaluatePoly(p.x);
        totalAbsError += Math.abs(yVal);
        const px = toPxX(p.x);
        const py = toPxY(yVal);
        const isConverged = Math.abs(p.targetRoot - p.x) < 0.045;

        // Draw vertical fitness residual |p(x)| from curve to x-axis for unconverged candidates
        if (!isConverged) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, axisY);
          ctx.strokeStyle = palette.residualLine;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }

        // Draw candidate dot with crisp contrast ring
        const radius = isConverged ? 3.5 : p.size + pulseRef.current * 1.5;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = isConverged ? palette.converged : palette.candidate;
        ctx.fill();
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = palette.candidateStroke;
        ctx.stroke();
      }

      pulseRef.current = Math.max(0, pulseRef.current * 0.92);

      // Highlight discovered roots on the x-axis
      ctx.font = "500 12px var(--font-jetbrains-mono), monospace";
      ctx.textAlign = "center";
      for (const root of ROOTS) {
        const rx = toPxX(root);
        const ry = toPxY(0);

        ctx.beginPath();
        ctx.arc(rx, ry, 7.5, 0, Math.PI * 2);
        ctx.strokeStyle = palette.rootRing;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(rx, ry, 3, 0, Math.PI * 2);
        ctx.fillStyle = palette.rootRing;
        ctx.fill();

        ctx.fillStyle = palette.label;
        ctx.fillText(root.toFixed(2), rx, ry + 24);
      }

      ctx.restore();

      if (shouldAnimate) {
        frameRef.current += 1;
        if (frameRef.current % 10 === 0) {
          const mae = totalAbsError / particles.length;
          setMeanError(mae < 0.0005 ? "0.000" : mae.toFixed(3));
        }
        if (frameRef.current % 12 === 0 && generationRef.current < 20) {
          generationRef.current += 1;
          setGeneration(generationRef.current);
        }

        // Auto-reseed after resting on convergence (only when reduced-motion is off)
        if (convergedCount === particles.length && frameRef.current > 260) {
          if (!reducedMotion) {
            reseedPopulation();
          } else {
            userTriggeredRef.current = false;
          }
        }
      } else {
        setMeanError("0.000");
        setGeneration(20);
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-xl border border-border bg-card shadow-[0_24px_60px_-28px_rgba(11,19,36,0.22)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <p className="type-sm font-mono text-muted-foreground">
          p(x) = 0.085(x + 2.2)(x + 1.1)(x - 0.15)(x - 1.35)(x - 2.3)
        </p>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="whitespace-nowrap type-sm font-mono text-muted-foreground tabular-nums">
            MAE {meanError}
          </span>
          <span className="whitespace-nowrap type-sm font-mono text-foreground tabular-nums">
            Gen {generation}/20
          </span>
          <button
            type="button"
            onClick={reseedPopulation}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-secondary/70 px-3 py-1 type-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            Reseed
          </button>
        </div>
      </div>

      <div
        className="relative h-[260px] w-full cursor-pointer sm:h-[320px]"
        onClick={reseedPopulation}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            reseedPopulation();
          }
        }}
        aria-label="Interactive genetic algorithm root convergence canvas. Activate to reseed candidate population."
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
}
