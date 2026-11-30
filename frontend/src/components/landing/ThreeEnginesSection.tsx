"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Activity,
  AlertCircle,
  ArrowDown,
  ArrowUpRight,
  Check,
  CheckCircle2,
  GitBranch,
  ShieldCheck,
} from "lucide-react";

const ENGINE_STEPS = [
  {
    id: "01",
    title: "Causal Predictive Watcher",
    subtitle: "Kinematic edge inference",
  },
  {
    id: "02",
    title: "OR-Tools Dispatcher",
    subtitle: "120ms CP-SAT rebalancing",
  },
  {
    id: "03",
    title: "One-Click IATF 8D Dossier",
    subtitle: "Signed OEM compliance",
  },
];

/**
 * 3-Engine Autonomous Causal Workflow section with smooth Motion reveals.
 */
export function ThreeEnginesSection() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section
      id="three-engines"
      className="w-full bg-surface-low/80 pt-24 pb-12 lg:pt-24 lg:pb-14 scroll-mt-0"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 flex flex-col gap-7">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="flex flex-col gap-2 max-w-3xl">
            <span className="font-mono text-sm text-emerald-deep uppercase font-semibold tracking-wider">
              Autonomous Causal Workflow
            </span>
            <h2 className="text-3xl md:text-5xl leading-[1.15] text-obsidian font-bold tracking-[-0.02em]">
              The Three Engines Behind Zero-Defect Machining
            </h2>
            <p className="text-base md:text-lg text-ink-secondary leading-[1.65]">
              A continuous sub-second loop uniting high-frequency kinematic
              physics, combinatorial schedule optimization, and zero-touch IATF
              compliance dossiers.
            </p>
          </div>
          <div className="shrink-0">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-surface-high text-obsidian font-mono text-sm font-semibold">
              Architecture v3.6.4
            </span>
          </div>
        </motion.div>

        {/* Interactive Step Flow Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ENGINE_STEPS.map((step, idx) => {
            const isActive = activeStep === idx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`text-left rounded-[20px] p-4 flex items-center gap-3.5 transition-all cursor-pointer border ${
                  isActive
                    ? "bg-white shadow-ceramic border-emerald/40 scale-[1.01]"
                    : "bg-white/70 border-white hover:bg-white"
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-full font-mono text-sm font-bold flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? "bg-obsidian text-white"
                      : "bg-surface-low text-ink-secondary"
                  }`}
                >
                  {step.id}
                </span>
                <div className="flex flex-col">
                  <span className="text-base font-semibold text-obsidian">
                    {step.title}
                  </span>
                  <span className="text-sm text-ink-secondary">
                    {step.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 3 Bento Engine Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* STEP 01: Causal Predictive Watcher */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`ceramic-card p-7 flex flex-col justify-between transition-colors ${
              activeStep === 0
                ? "ring-2 ring-emerald/50 shadow-ceramic-lg"
                : "opacity-95"
            }`}
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm px-3 py-1 rounded-full bg-surface-low text-ink-secondary font-semibold">
                  STEP 01
                </span>
                <Activity className="w-6 h-6 text-emerald" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-2xl font-bold text-obsidian">
                  Causal Predictive Watcher
                </h3>
                <p className="text-base text-ink-secondary">
                  Sub-micron harmonic vibration &amp; thermal deflection
                  analytics.
                </p>
              </div>

              {/* Stylized Waveform & SHAP Graphic */}
              <div className="ceramic-well p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm text-obsidian font-semibold">
                    Harmonic Signature
                  </span>
                  <span className="font-mono text-sm px-2.5 py-0.5 rounded-full bg-rose-soft text-rose-deep font-semibold">
                    DRIFT DETECTED
                  </span>
                </div>

                <div className="w-full h-20 flex items-center justify-center relative">
                  <svg
                    className="w-full h-full text-emerald"
                    fill="none"
                    preserveAspectRatio="none"
                    viewBox="0 0 300 80"
                  >
                    <path
                      d="M0 40 Q 20 20, 40 40 T 80 40 T 120 40 T 160 30 T 180 60 T 200 15 T 220 65 T 240 20 T 260 55 T 280 35 T 300 40"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.4"
                    />
                    <line
                      stroke="#EF4444"
                      strokeDasharray="4 4"
                      strokeWidth="1.5"
                      x1="0"
                      x2="300"
                      y1="18"
                      y2="18"
                    />
                  </svg>
                  <span className="absolute top-0 left-1 font-mono text-sm font-semibold text-rose-deep">
                    CRITICAL WEAR THRESHOLD
                  </span>
                </div>

                {/* SHAP Feature Bars */}
                <div className="flex flex-col gap-2 pt-1">
                  <span className="font-mono text-sm uppercase text-ink-muted font-semibold">
                    Top SHAP Root Causes
                  </span>
                  <div className="flex items-center justify-between font-mono text-sm">
                    <span className="text-obsidian">Tool Wear / Vib RMS</span>
                    <span className="text-emerald-deep font-bold">48%</span>
                  </div>
                  <div className="w-full bg-white h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald h-full rounded-full"
                      style={{ width: "48%" }}
                    />
                  </div>
                  <div className="flex items-center justify-between font-mono text-sm pt-1">
                    <span className="text-obsidian">Torque / Coolant Δ</span>
                    <span className="text-ink-secondary font-bold">31%</span>
                  </div>
                  <div className="w-full bg-white h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-cyan h-full rounded-full"
                      style={{ width: "31%" }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-5 flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald shrink-0" />
              <span className="font-mono text-sm text-ink-secondary">
                Flagged 38 mins prior to spindle thermal lockup
              </span>
            </div>
          </motion.div>

          {/* STEP 02: OR-Tools Schedule Recovery */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
            className={`ceramic-card p-7 flex flex-col justify-between transition-colors ${
              activeStep === 1
                ? "ring-2 ring-cyan/60 shadow-ceramic-lg"
                : "opacity-95"
            }`}
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm px-3 py-1 rounded-full bg-surface-low text-ink-secondary font-semibold">
                  STEP 02
                </span>
                <GitBranch className="w-6 h-6 text-cyan" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-2xl font-bold text-obsidian">
                  OR-Tools Schedule Recovery
                </h3>
                <p className="text-base text-ink-secondary">
                  Constraint programming (CP-SAT) dynamic plant line
                  rebalancing.
                </p>
              </div>

              {/* Stylized Node Routing Graph */}
              <div className="ceramic-well p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm text-obsidian font-semibold">
                    Job: #BP-8812 (Maruti Axles)
                  </span>
                  <span className="font-mono text-sm px-2.5 py-0.5 rounded-full bg-cyan-soft text-cyan-deep font-semibold">
                    118ms Solver
                  </span>
                </div>

                <div className="flex flex-col gap-2 py-1">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/80 opacity-75">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose shrink-0" />
                      <span className="font-mono text-sm line-through text-ink-muted">
                        CNC-02 (Degraded)
                      </span>
                    </div>
                    <span className="font-mono text-sm text-rose-deep font-semibold">
                      REROUTED
                    </span>
                  </div>

                  <div className="flex items-center justify-center">
                    <ArrowDown className="w-5 h-5 text-emerald" />
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white shadow-sm border border-emerald/40">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald shrink-0" />
                      <span className="font-mono text-sm text-obsidian font-semibold">
                        CNC-03 (Calibrated)
                      </span>
                    </div>
                    <span className="font-mono text-sm text-emerald-deep font-semibold">
                      OPTIMAL
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="p-2.5 rounded-xl bg-white">
                    <span className="font-mono text-sm text-ink-muted uppercase block">
                      Late Penalty
                    </span>
                    <span className="font-mono text-sm text-emerald-deep font-bold">
                      ₹0.00 Incurred
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white">
                    <span className="font-mono text-sm text-ink-muted uppercase block">
                      OEE Saved
                    </span>
                    <span className="font-mono text-sm text-obsidian font-bold">
                      +9.4% Preserved
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-5 flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan shrink-0" />
              <span className="font-mono text-sm text-ink-secondary">
                42 constraints solved including fixture &amp; operator skills
              </span>
            </div>
          </motion.div>

          {/* STEP 03: One-Click IATF 8D Dossier */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
            className={`ceramic-card p-7 flex flex-col justify-between transition-colors ${
              activeStep === 2
                ? "ring-2 ring-obsidian/30 shadow-ceramic-lg"
                : "opacity-95"
            }`}
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm px-3 py-1 rounded-full bg-surface-low text-ink-secondary font-semibold">
                  STEP 03
                </span>
                <ShieldCheck className="w-6 h-6 text-emerald" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-2xl font-bold text-obsidian">
                  One-Click IATF 8D Dossier
                </h3>
                <p className="text-base text-ink-secondary">
                  Autonomous D1–D8 root-cause &amp; containment documentation.
                </p>
              </div>

              {/* Stylized Document Mockup */}
              <div className="ceramic-well p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm text-obsidian font-semibold">
                    Dossier #8D-2036-0914
                  </span>
                  <span className="font-mono text-sm px-2.5 py-0.5 rounded-full bg-emerald-soft text-emerald-deep font-semibold">
                    AUTOMATED
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white flex flex-col gap-2 shadow-sm">
                  {[
                    "D1: Cross-Functional Team",
                    "D2: Anomaly & Spindle Log",
                    "D3: Auto-Reroute CNC-03",
                    "D4: Ishikawa Fishbone Tree",
                  ].map((line) => (
                    <div
                      key={line}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="font-mono text-sm font-medium text-obsidian">
                        {line}
                      </span>
                      <Check className="w-4 h-4 text-emerald shrink-0" />
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-high">
                  <span className="font-mono text-sm text-obsidian">
                    SHA-256 Shift Lead Sign
                  </span>
                  <span className="font-mono text-sm text-emerald-deep font-bold">
                    VERIFIED
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-5 flex items-center justify-between gap-2">
              <span className="font-mono text-sm text-ink-secondary">
                Submitted to Tata Motors portal
              </span>
              <Link
                href="/dashboard"
                className="font-mono text-sm text-emerald-deep hover:underline font-semibold inline-flex items-center gap-1 shrink-0"
              >
                <span>View PDF</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
