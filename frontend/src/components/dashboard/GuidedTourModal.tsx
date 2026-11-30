"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  FileCheck2,
  GanttChartSquare,
  Network,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import type { InspectorTab, ViewMode } from "./types";

export interface TourStep {
  id: string;
  target?: string;
  placement: "center" | "right" | "left" | "top" | "bottom";
  badge: string;
  title: string;
  description: string;
  tip: string;
  icon: typeof Compass;
  accentClass: string;
  viewMode?: ViewMode;
  inspectorTab?: InspectorTab;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    placement: "center",
    badge: "Step 1 of 6 • Overview",
    title: "Welcome to the LinePulse AI Control Tower",
    description:
      "Your live 2-column Digital Twin is active behind this card: the 70% Plant Canvas on the left and the 30% Intelligence Inspector on the right.",
    tip: "Click Next to spotlight each live control directly on the screen.",
    icon: Compass,
    accentClass: "bg-[#D1FAE5] text-[#065F46]",
    viewMode: "graph",
    inspectorTab: "trace",
  },
  {
    id: "causal-twin",
    target: "canvas-graph",
    placement: "right",
    badge: "Step 2 of 6 • Causal Twin Graph",
    title: "Hover Any Card for Live Telemetry",
    description:
      "CNC workcells (CNC-01 to CNC-04) connect to Tier-1 OEM orders via Bezier curves. Cards stay compact so nothing overlaps.",
    tip: "Move your pointer over any CNC or OEM card to expand RPM, Torque, Tool Wear, and SLA details.",
    icon: Network,
    accentClass: "bg-[#CFFAFE] text-[#155E75]",
    viewMode: "graph",
  },
  {
    id: "drift-injection",
    target: "drift-dock",
    placement: "top",
    badge: "Step 3 of 6 • Live Simulation",
    title: "Inject Tool Wear Drift on CNC-02",
    description:
      "Click this floating dock button to inject a real-time spindle wear & torque anomaly on CNC-02.",
    tip: "Google OR-Tools CP-SAT isolates CNC-02 and reroutes threatened orders to CNC-03 in under 150ms.",
    icon: Zap,
    accentClass: "bg-amber-100 text-[#92400E]",
    viewMode: "graph",
  },
  {
    id: "views-and-persona",
    target: "view-switcher",
    placement: "bottom",
    badge: "Step 4 of 6 • Multi-View & Personas",
    title: "Switch Between Graph, CP-SAT Gantt & SCADA",
    description:
      "We just switched the canvas to CP-SAT Gantt so you can see the live production timeline. Use these pills anytime to switch views.",
    tip: "Toggle Operator / Engineer in the top bar to reveal P(Fail), RUL minutes, and Kelvin thermal telemetry.",
    icon: GanttChartSquare,
    accentClass: "bg-[#EFF3FF] text-[#0F172A]",
    viewMode: "gantt",
  },
  {
    id: "inspector",
    target: "inspector-panel",
    placement: "left",
    badge: "Step 5 of 6 • Intelligence Inspector",
    title: "Agent Trace & SHAP Root-Cause Attribution",
    description:
      "The highlighted right panel shows LightGBM SHAP feature drivers (Tool Wear, Torque, Speed) and the Watcher → Simulator → Planner trace.",
    tip: "Click any CNC card on the left canvas to immediately inspect its SHAP breakdown here.",
    icon: Bot,
    accentClass: "bg-[#CFFAFE] text-[#155E75]",
    viewMode: "graph",
    inspectorTab: "shap",
  },
  {
    id: "eight-d",
    target: "generate-8d",
    placement: "left",
    badge: "Step 6 of 6 • IATF 16949 Compliance",
    title: "One-Click Printable A4 8D Audit Dossier",
    description:
      "Click the highlighted Generate IATF 8D PDF button to compile a complete D1–D8 corrective action report.",
    tip: "The slide-over A4 dossier is SHA-256 verified and ready to print or save as PDF for OEM audits.",
    icon: FileCheck2,
    accentClass: "bg-[#D1FAE5] text-[#065F46]",
    inspectorTab: "audit",
  },
];

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface GuidedTourModalProps {
  open: boolean;
  stepIndex: number;
  onStepChange: (nextIndex: number) => void;
  onClose: () => void;
  onSyncContext?: (viewMode?: ViewMode, inspectorTab?: InspectorTab) => void;
}

export function GuidedTourModal({
  open,
  stepIndex,
  onStepChange,
  onClose,
  onSyncContext,
}: GuidedTourModalProps) {
  const step = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  const measureTarget = useCallback(() => {
    setViewport({ width: window.innerWidth, height: window.innerHeight });
    if (!step.target) {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector(`[data-tour="${step.target}"]`);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    setTargetRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: r.width + pad * 2,
      height: r.height + pad * 2,
    });
  }, [step.target]);

  useEffect(() => {
    if (!open) return;
    onSyncContext?.(step.viewMode, step.inspectorTab);
    const raf = requestAnimationFrame(() => measureTarget());
    const timer = setTimeout(() => measureTarget(), 80);
    window.addEventListener("resize", measureTarget);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener("resize", measureTarget);
    };
  }, [open, stepIndex, step.viewMode, step.inspectorTab, onSyncContext, measureTarget]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && !isLast) onStepChange(stepIndex + 1);
      if (e.key === "ArrowLeft" && !isFirst) onStepChange(stepIndex - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, stepIndex, isFirst, isLast, onStepChange, onClose]);

  if (!open) return null;

  const cardWidth = Math.min(420, viewport.width - 32);
  const estimatedCardHeight = 410;
  const margin = 18;

  const computeCardStyle = (): React.CSSProperties => {
    if (!targetRect || step.placement === "center") {
      return {
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: `${cardWidth}px`,
      };
    }

    let top = viewport.height / 2 - estimatedCardHeight / 2;
    let left = viewport.width / 2 - cardWidth / 2;

    if (step.placement === "right") {
      left = targetRect.left + targetRect.width + margin;
      top = targetRect.top + Math.min(40, targetRect.height / 4);
      if (left + cardWidth > viewport.width - 16) {
        left = viewport.width - cardWidth - 20;
      }
    } else if (step.placement === "left") {
      left = targetRect.left - cardWidth - margin;
      top = Math.min(
        targetRect.top,
        viewport.height - estimatedCardHeight - 20
      );
      if (left < 16) {
        left = 16;
      }
    } else if (step.placement === "top") {
      left = targetRect.left + targetRect.width / 2 - cardWidth / 2;
      top = targetRect.top - estimatedCardHeight - margin;
    } else if (step.placement === "bottom") {
      left = targetRect.left + targetRect.width / 2 - cardWidth / 2;
      top = targetRect.top + targetRect.height + margin;
    }

    const clampedLeft = Math.max(
      16,
      Math.min(left, viewport.width - cardWidth - 16)
    );
    const clampedTop = Math.max(
      16,
      Math.min(top, viewport.height - estimatedCardHeight - 16)
    );

    return {
      top: `${clampedTop}px`,
      left: `${clampedLeft}px`,
      width: `${cardWidth}px`,
      maxHeight: "calc(100vh - 32px)",
      overflowY: "auto",
    };
  };

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none"
      role="dialog"
      aria-modal="false"
      aria-label="LinePulse AI Guided Tour"
    >
      {/* Non-blocking Live Spotlight Ring (UI stays 100% sharp, bright, and interactive) */}
      {targetRect && (
        <div
          className="fixed rounded-[24px] border-2 border-[#06B6D4] ring-4 ring-[#06B6D4]/30 pointer-events-none transition-all duration-300"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            boxShadow: "0 0 28px rgba(6, 182, 212, 0.35)",
          }}
        />
      )}

      {/* Interactive Floating Coachmark Card */}
      <div
        style={computeCardStyle()}
        className="fixed z-10 pointer-events-auto bg-white/95 backdrop-blur-md rounded-[26px] border-2 border-[#06B6D4]/40 shadow-[0_24px_60px_-12px_rgba(15,23,42,0.24)] p-6 flex flex-col gap-4 transition-all duration-300"
      >
        {/* Top Row: Step Badge + Close */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0 ${step.accentClass}`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <span className="font-mono text-[14px] font-bold uppercase tracking-wider text-[#475569]">
              {step.badge}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Guided Tour"
            className="w-8 h-8 rounded-full bg-[#EFF3FF] hover:bg-[#DFE9FC] text-[#0F172A] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Title & Body */}
        <div className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-[#0F172A] tracking-tight leading-snug">
            {step.title}
          </h2>
          <p className="text-[16px] leading-[1.55] text-[#475569]">
            {step.description}
          </p>
        </div>

        {/* Actionable Pro Tip Box */}
        <div className="bg-[#EFF3FF] rounded-[16px] p-3.5 border border-slate-200/70 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-[#06B6D4] shrink-0 mt-1" />
          <p className="text-[14px] leading-[1.5] text-[#0F172A] font-medium">
            {step.tip}
          </p>
        </div>

        {/* Progress Dots + Navigation Footer */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" aria-label="Tour Progress">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to step ${idx + 1}`}
                onClick={() => onStepChange(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stepIndex
                    ? "w-6 bg-[#0F172A]"
                    : "w-2 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {isFirst ? (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-full text-[14px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#EFF3FF] transition-colors cursor-pointer"
              >
                Skip
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStepChange(stepIndex - 1)}
                className="px-3.5 py-2 rounded-full bg-[#EFF3FF] hover:bg-[#DFE9FC] text-[14px] font-semibold text-[#0F172A] flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}

            {isLast ? (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-[#10B981] hover:bg-emerald-600 text-white text-[14px] font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Done</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStepChange(stepIndex + 1)}
                className="px-4 py-2 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white text-[14px] font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
