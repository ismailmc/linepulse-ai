"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { ArrowRight, Calculator, Network, Quote } from "lucide-react";

interface RollingKpiProps {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  accent?: boolean;
}

/**
 * Rolling numerical KPI counter triggered on viewport entry.
 */
function RollingKpi({
  target,
  decimals = 0,
  prefix = "",
  suffix = "",
  accent = false,
}: RollingKpiProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 1100;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, target]);

  return (
    <span
      ref={ref}
      className={`text-2xl md:text-3xl font-mono tabular-nums leading-[1.1] font-bold tracking-tight ${
        accent ? "text-emerald-deep" : "text-obsidian"
      }`}
    >
      {prefix}
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/**
 * Quantified Economic Ledger + Day-1 Pilot Wedge vs Multi-Plant Autonomy.
 */
export function RoiLedgerSection() {
  const [spindles, setSpindles] = useState(12);
  const [downtimeHrs, setDowntimeHrs] = useState(14);
  const [penaltyRate, setPenaltyRate] = useState(1.8);

  // Conservative 72% unplanned downtime & scrap prevention model
  const annualPenaltySaved = +(downtimeHrs * penaltyRate * 12 * 0.65).toFixed(1);
  const annualScrapSaved = +(spindles * 0.48 * 12 * 0.55).toFixed(1);
  const totalAnnualRecovered = +(annualPenaltySaved + annualScrapSaved).toFixed(1);
  const paybackDays = Math.max(
    9,
    Math.round((1.5 / Math.max(0.5, totalAnnualRecovered)) * 365)
  );

  return (
    <>
      {/* Quantified Economic Ledger */}
      <section
        id="roi-ledger"
        className="w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 min-h-screen flex items-center pt-24 pb-12 scroll-mt-0"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="ceramic-tray w-full p-8 md:p-14 flex flex-col gap-12"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-sm text-emerald-deep uppercase font-semibold tracking-wider">
                Quantified Economic Ledger
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-obsidian tracking-tight">
                The 2026 Wedge vs. The 2036 Standard
              </h2>
            </div>
            <span className="font-mono text-sm text-ink-secondary px-4 py-1.5 rounded-full bg-surface-low w-fit">
              Aggregated across 140+ active CNC spindles
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="ceramic-well p-6 flex flex-col"
            >
              <RollingKpi target={94.8} decimals={1} suffix="%" />
              <span className="text-xl font-semibold text-obsidian mt-2">
                Average Plant OEE
              </span>
              <p className="text-base text-ink-secondary mt-1.5">
                Up from an unmonitored baseline of 76.2% across Tier-2 lines.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="ceramic-well p-6 flex flex-col"
            >
              <RollingKpi target={0} decimals={0} suffix=" min" accent />
              <span className="text-xl font-semibold text-obsidian mt-2">
                OEM SLA Breaches
              </span>
              <p className="text-base text-ink-secondary mt-1.5">
                Zero line-stop debit notes incurred by OEM partners in 12
                months.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="ceramic-well p-6 flex flex-col"
            >
              <RollingKpi target={3} decimals={0} suffix=" Secs" />
              <span className="text-xl font-semibold text-obsidian mt-2">
                8D Report Turnaround
              </span>
              <p className="text-base text-ink-secondary mt-1.5">
                Down from 7 business days of manual spreadsheet reconciliation.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="ceramic-well p-6 flex flex-col"
            >
              <RollingKpi
                target={28.4}
                decimals={1}
                prefix="₹"
                suffix="L"
                accent
              />
              <span className="text-xl font-semibold text-obsidian mt-2">
                Annual Net Profit Recovered
              </span>
              <p className="text-base text-ink-secondary mt-1.5">
                Direct savings via scrapped billet prevention &amp; tool life.
              </p>
            </motion.div>
          </div>

          {/* Interactive Plant ROI Calculator */}
          <div className="pt-6 border-t border-slate-200/80 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-emerald-deep" />
                <span className="font-mono text-sm font-bold uppercase tracking-wider text-obsidian">
                  Interactive Plant ROI Calculator
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="ceramic-well p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm font-semibold text-obsidian">
                    <span>CNC Spindles</span>
                    <span className="font-mono text-emerald-deep">{spindles}</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={60}
                    step={2}
                    value={spindles}
                    onChange={(e) => setSpindles(Number(e.target.value))}
                    className="w-full accent-[#10B981] cursor-pointer"
                  />
                </label>

                <label className="ceramic-well p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm font-semibold text-obsidian">
                    <span>Downtime / mo</span>
                    <span className="font-mono text-emerald-deep">
                      {downtimeHrs}h
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={40}
                    step={1}
                    value={downtimeHrs}
                    onChange={(e) => setDowntimeHrs(Number(e.target.value))}
                    className="w-full accent-[#10B981] cursor-pointer"
                  />
                </label>

                <label className="ceramic-well p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm font-semibold text-obsidian">
                    <span>SLA Penalty</span>
                    <span className="font-mono text-emerald-deep">
                      ₹{penaltyRate.toFixed(1)}L/hr
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={5}
                    step={0.1}
                    value={penaltyRate}
                    onChange={(e) => setPenaltyRate(Number(e.target.value))}
                    className="w-full accent-[#10B981] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <div className="lg:col-span-5 bg-obsidian text-white rounded-[22px] p-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center justify-between gap-4 shadow-ceramic">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-sm uppercase tracking-wider text-emerald">
                  Estimated Annual Recovery
                </span>
                <span className="text-2xl md:text-3xl font-mono tabular-nums font-bold text-white">
                  ₹{totalAnnualRecovered.toFixed(1)}L / yr
                </span>
                <span className="font-mono text-sm text-slate-300">
                  Payback in ~{paybackDays} days • Scrap ₹{annualScrapSaved}L
                </span>
              </div>
              <a
                href="#pricing"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Lock ROI Plan</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Day-1 Pilot Wedge vs Multi-Plant Autonomy */}
      <section
        id="causal-twin"
        className="w-full pt-24 pb-16 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 scroll-mt-0"
      >
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-14 gap-3">
          <span className="font-mono text-sm uppercase tracking-wider text-emerald-deep font-semibold">
            Quantifiable Floor Economics
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-obsidian tracking-tight">
            Day-1 Pilot Wedge vs. Multi-Plant Autonomy
          </h2>
          <p className="text-base md:text-lg text-ink-secondary leading-[1.65]">
            Designed to deploy non-invasively within 48 hours without halting
            production lines. Prove financial upside on 4 critical machines
            before expanding cluster-wide.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Card 1: 2026 Day-1 Plant Wedge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="ceramic-card p-8 md:p-10 flex flex-col justify-between gap-8"
          >
            <div>
              <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                <div>
                  <span className="font-mono text-sm text-ink-secondary uppercase font-semibold">
                    Stage 01 Deployment
                  </span>
                  <h3 className="text-2xl md:text-3xl font-bold text-obsidian mt-1">
                    Single 4-Machine Cell Wedge
                  </h3>
                </div>
                <span className="px-3.5 py-1 rounded-full bg-surface-low font-mono text-sm font-semibold text-obsidian">
                  Day 1 to Day 60
                </span>
              </div>

              <p className="text-base md:text-lg text-ink-secondary mb-8 leading-[1.65]">
                Connect edge gateways to 4 bottleneck CNCs (e.g. differential
                casing or cylinder head milling cells). Instantly expose tool
                chatter regimes, hidden micro-stoppages, and schedule
                bottlenecks.
              </p>

              <div className="grid grid-cols-3 gap-4 p-5 ceramic-well mb-8">
                <div className="flex flex-col">
                  <span className="font-mono text-lg font-bold text-obsidian">
                    94.8%
                  </span>
                  <span className="text-sm text-ink-secondary">
                    Machine OEE
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-lg font-bold text-emerald-deep">
                    0 min
                  </span>
                  <span className="text-sm text-ink-secondary">
                    OEM SLA Breaches
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-lg font-bold text-obsidian">
                    ₹4.8L
                  </span>
                  <span className="text-sm text-ink-secondary">
                    Scrap Avoided
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-[18px] bg-surface-low flex items-start gap-3">
                <Quote className="w-6 h-6 text-emerald shrink-0 mt-1" />
                <p className="text-base text-ink-secondary italic">
                  &ldquo;LinePulse caught a harmonic spindle bearing runaway on
                  our Haas VF-4 in Pithampur 42 minutes before catastrophic
                  lockout, preserving a ₹2.6L batch of tier-1 EV
                  gearboxes.&rdquo;
                  <span className="block mt-2 font-mono text-sm font-bold not-italic text-obsidian">
                    — VP Operations, Shriram Automotive Components
                  </span>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Card 2: 2036 Multi-Plant Cluster OS */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
            className="bg-obsidian rounded-[28px] p-8 md:p-10 text-white shadow-ceramic-lg flex flex-col justify-between gap-8"
          >
            <div>
              <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                <div>
                  <span className="font-mono text-sm text-emerald uppercase font-semibold">
                    Stage 02 Expansion
                  </span>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mt-1">
                    Autonomous Cluster OS
                  </h3>
                </div>
                <span className="px-3.5 py-1 rounded-full bg-white/10 font-mono text-sm font-semibold text-emerald-soft">
                  Full Shop Floor
                </span>
              </div>

              <p className="text-base md:text-lg text-slate-300 mb-8 leading-[1.65]">
                Full-floor integration across 40+ multi-axis machines, ERP
                inventory streams, and automated tool changers. Schedule shifts
                dynamically across Pune, Chennai, and Pithampur facilities.
              </p>

              <div className="grid grid-cols-3 gap-4 p-5 rounded-[18px] bg-white/10 mb-8">
                <div className="flex flex-col">
                  <span className="font-mono text-lg font-bold text-emerald-soft">
                    ₹28.4L
                  </span>
                  <span className="text-sm text-slate-300">
                    Net Profit / Yr
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-lg font-bold text-white">
                    3 Sec
                  </span>
                  <span className="text-sm text-slate-300">
                    8D Dossier SLA
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-lg font-bold text-emerald-soft">
                    100%
                  </span>
                  <span className="text-sm text-slate-300">
                    OEM Audit Score
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-[18px] bg-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Network className="w-6 h-6 text-cyan" />
                  <span className="text-base font-medium text-white">
                    Multi-Factory CP-SAT Mesh
                  </span>
                </div>
                <span className="font-mono text-sm text-emerald-soft font-semibold">
                  120ms Distributed Sync
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
