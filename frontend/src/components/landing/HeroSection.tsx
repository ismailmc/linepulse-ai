"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Lock,
  Radio,
  ShieldCheck,
  Zap,
} from "lucide-react";

const CncSpindleCanvas = dynamic(
  () =>
    import("./CncSpindleCanvas").then((mod) => ({
      default: mod.CncSpindleCanvas,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-64 h-64 rounded-full bg-surface-high/60 blur-2xl animate-pulse" />
      </div>
    ),
  }
);

/**
 * Full-bleed interactive 3D CNC Spindle Hero with directional ceramic scrim,
 * mouse parallax, live drift toggle, and floating Spatial Ceramic telemetry overlays.
 */
export function HeroSection() {
  const [driftActive, setDriftActive] = useState(false);

  return (
    <section
      id="platform"
      className="relative min-h-[94vh] w-full flex items-center overflow-hidden pt-28 pb-16 md:py-28"
    >
      {/* Ambient Ceramic Glows */}
      <div className="absolute -top-24 left-1/3 w-[760px] h-[420px] bg-emerald-soft/40 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-1/4 w-[540px] h-[360px] bg-cyan-soft/45 blur-[110px] rounded-full pointer-events-none -z-10" />

      {/* Full-Bleed Interactive 3D CNC Spindle Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <CncSpindleCanvas driftActive={driftActive} />
      </div>

      {/* Directional Ceramic Scrim for Crisp Typography Legibility */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#F4F6FA] via-[#F4F6FA]/92 to-transparent w-full lg:w-[62%] pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-28 z-10 bg-gradient-to-t from-[#F4F6FA] to-transparent pointer-events-none" />

      {/* Foreground Content Grid */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Brand Copy & Authority Triggers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col items-start gap-6"
          >
            {/* Eyebrow Pill */}
            <div className="inline-flex flex-wrap items-center gap-2.5 px-4 py-2 rounded-full bg-white/95 backdrop-blur-md shadow-ceramic border border-white">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald" />
              </span>
              <span className="font-mono text-sm font-semibold text-obsidian uppercase tracking-wider">
                Zero-Hardware Industrial OS
              </span>
              <span className="text-ink-muted font-mono text-sm">•</span>
              <span className="font-mono text-sm font-semibold text-emerald-deep uppercase tracking-wider">
                Built for Bharat MSMEs &amp; Tier-2 Auto
              </span>
            </div>

            {/* Display Headline */}
            <h1 className="text-5xl md:text-7xl leading-[1.08] tracking-tight font-bold text-obsidian">
              Zero Unplanned Downtime.
              <br />
              <span className="text-ink-muted font-semibold">
                Zero Missed OEM SLAs.
              </span>
            </h1>

            {/* Executive Subheadline (17-18px) */}
            <p className="text-base md:text-lg text-ink-secondary max-w-2xl leading-[1.65]">
              LinePulse ingests edge CNC sensor telemetry and controller logs
              via non-invasive MTConnect/OPC-UA. When tool vibration drifts, our
              120ms Google OR-Tools CP-SAT engine instantly reroutes critical
              work orders and auto-drafts 100% compliant IATF 16949 8D audit
              dossiers before the shift ends.
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto pt-1">
              <a
                href="#pilot"
                className="group inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-obsidian text-white hover:bg-slate-800 transition-all shadow-ceramic-pill active:scale-[0.98] text-lg font-semibold"
              >
                <span>Book 14-Day Plant Pilot</span>
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </a>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-white/95 text-obsidian hover:bg-surface-high transition-all shadow-ceramic border border-white active:scale-[0.98] text-lg font-medium"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-emerald shadow-[0_0_10px_rgba(16,185,129,0.8)] animate-pulse" />
                <span>Explore Live Control Tower</span>
                <ArrowUpRight className="w-5 h-5 text-ink-secondary" />
              </Link>
            </div>

            <p className="font-mono text-sm text-ink-secondary">
              ✓ Zero CapEx required &nbsp;•&nbsp; Non-invasive deployment in 48
              hours &nbsp;•&nbsp; ISO 27001 Certified
            </p>

            {/* 3-Stat Precision Micro Proof Strip */}
            <div className="w-full max-w-2xl pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-[22px] bg-white/90 backdrop-blur-md shadow-ceramic border border-white">
                <div className="flex flex-col">
                  <span className="text-2xl md:text-3xl font-mono tabular-nums font-bold text-obsidian">
                    120ms
                  </span>
                  <span className="text-sm text-ink-secondary">
                    CP-SAT Dispatch
                  </span>
                </div>
                <div className="flex flex-col sm:pl-4 sm:border-l sm:border-slate-200">
                  <span className="text-2xl md:text-3xl font-mono tabular-nums font-bold text-emerald-deep">
                    ₹18L–₹35L/yr
                  </span>
                  <span className="text-sm text-ink-secondary">
                    Saved Per Plant
                  </span>
                </div>
                <div className="flex flex-col sm:pl-4 sm:border-l sm:border-slate-200">
                  <span className="text-2xl md:text-3xl font-mono tabular-nums font-bold text-cyan-deep">
                    100% Ready
                  </span>
                  <span className="text-sm text-ink-secondary">
                    IATF 16949 Audits
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 mt-3.5">
                <span className="w-2 h-2 rounded-full bg-emerald shrink-0" />
                <span className="font-mono text-sm uppercase text-ink-secondary tracking-wider font-medium">
                  Adopted across 48+ CNC clusters in Pithampur, Sanand, Manesar,
                  Pune &amp; Rajkot
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Floating Ceramic Telemetry Overlays + Live Drift Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              ease: [0.22, 1, 0.36, 1],
              delay: 0.1,
            }}
            className="lg:col-span-5 flex flex-col gap-4 items-end justify-center pointer-events-auto"
          >
            {/* Interactive Live Drift Control Pill */}
            <button
              type="button"
              onClick={() => setDriftActive((prev) => !prev)}
              className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full font-mono text-sm font-semibold shadow-ceramic border transition-all active:scale-[0.98] cursor-pointer ${
                driftActive
                  ? "bg-amber-soft text-amber-deep border-amber"
                  : "bg-white/95 text-obsidian border-white hover:bg-surface-high"
              }`}
            >
              <Activity
                className={`w-4 h-4 ${
                  driftActive ? "text-amber animate-pulse" : "text-emerald"
                }`}
              />
              <span>
                {driftActive
                  ? "Reset Spindle to Nominal"
                  : "Simulate Live Tool Drift"}
              </span>
            </button>

            {/* Telemetry Card 1: Spindle #04 Load & Edge Node */}
            <div className="w-full max-w-sm ceramic-card p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      driftActive
                        ? "bg-rose animate-ping"
                        : "bg-emerald animate-pulse"
                    }`}
                  />
                  <span className="font-mono text-sm font-semibold text-obsidian">
                    FANUC ROBODRILL α-D21LiB5
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono text-sm font-semibold ${
                    driftActive
                      ? "bg-rose-soft text-rose-deep"
                      : "bg-emerald-soft text-emerald-deep"
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  {driftActive ? "DRIFT" : "LIVE"}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-sm text-ink-secondary uppercase">
                  Spindle #04 Load
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-low text-obsidian font-mono text-sm font-semibold">
                  {driftActive ? "11,480 RPM" : "14,200 RPM"}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span
                  className={`font-mono text-lg font-bold ${
                    driftActive ? "text-rose-deep" : "text-obsidian"
                  }`}
                >
                  {driftActive ? "86.2% Wear" : "78.4% Wear"}
                </span>
                <span className="font-mono text-sm text-ink-muted">
                  Lim 80.0%
                </span>
              </div>

              <div className="w-full bg-surface-low h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    driftActive ? "bg-rose" : "bg-emerald"
                  }`}
                  style={{ width: driftActive ? "86.2%" : "78.4%" }}
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-mono text-sm">
                <span className="text-ink-secondary">
                  Vib RMS: {driftActive ? "0.482 mm/s²" : "0.124 mm/s²"}
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-deep font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  IATF Lock
                </span>
              </div>
            </div>

            {/* Telemetry Card 2: Dynamic CP-SAT Re-dispatch */}
            <div className="w-full max-w-sm ceramic-card p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 rounded-full bg-cyan-soft text-cyan-deep items-center justify-center">
                  <Zap className="w-4 h-4" />
                </span>
                <span className="font-mono text-sm text-obsidian font-semibold uppercase">
                  Dynamic Re-dispatch: 120ms
                </span>
              </div>
              <p className="font-mono text-sm text-ink-secondary leading-snug">
                {driftActive ? "Rerouting " : "Shifted "}
                <span className="text-obsidian font-semibold">
                  420 Gear Blanks
                </span>{" "}
                from <span className="line-through text-ink-muted">CNC-02</span>{" "}
                →{" "}
                <span className="text-emerald-deep font-semibold">CNC-03</span>
              </p>
              <div className="inline-flex items-center gap-1.5 pt-0.5 text-emerald-deep font-mono text-sm font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Zero Late Penalty Incurred</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
