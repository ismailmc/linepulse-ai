"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, MapPin } from "lucide-react";

/**
 * Pithampur Tier-2 Auto Components Case Study highlight.
 */
export function CaseStudySection() {
  return (
    <section
      id="case-study"
      className="w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 min-h-screen flex items-center pt-24 pb-14 scroll-mt-0"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden p-8 md:p-12 rounded-[28px] bg-surface-high border border-white/90 shadow-ceramic-lg"
      >
        {/* Decorative radial shine */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-emerald-soft/60 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white w-fit shadow-sm">
              <MapPin className="w-4 h-4 text-emerald" />
              <span className="font-mono text-sm text-obsidian uppercase font-semibold">
                Pithampur Industrial Corridor, Madhya Pradesh
              </span>
            </div>

            <h3 className="text-2xl md:text-3xl font-bold text-obsidian tracking-tight leading-snug">
              How Shriram Automotive Precision eliminated ₹32 Lakhs in monthly
              rejection debit notes across 34 Fanuc &amp; Haas 5-axis machines.
            </h3>

            <blockquote className="text-base md:text-lg text-ink-secondary italic pl-5 border-l-2 border-emerald leading-[1.65]">
              &ldquo;Before LinePulse, a snapped boring tool meant 12 rejected
              gear cases, a two-hour unplanned line stoppage, and panic calls
              from Maruti&rsquo;s procurement desk. Today, the OR-Tools solver
              redirects the batch before the operator even hears the
              chatter.&rdquo;
            </blockquote>

            <div className="flex items-center gap-3.5 pt-1">
              <div className="w-11 h-11 rounded-full bg-obsidian flex items-center justify-center text-white font-semibold text-base shrink-0">
                RK
              </div>
              <div className="flex flex-col">
                <span className="text-base font-semibold text-obsidian">
                  Rajesh Khatri
                </span>
                <span className="font-mono text-sm text-ink-secondary">
                  VP of Manufacturing Operations, Shriram Automotive
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-4 p-6 rounded-[22px] bg-white shadow-ceramic border border-white">
            <span className="font-mono text-sm uppercase text-ink-muted font-semibold">
              Verified Outcome Metrics
            </span>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-sm text-ink-secondary">
                Final Rejection Rate
              </span>
              <div className="flex items-center gap-1.5 font-mono text-base">
                <span className="line-through text-ink-muted">4.8%</span>
                <span className="text-emerald-deep font-bold">→ 0.12%</span>
              </div>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-sm text-ink-secondary">
                Monthly Debit Notes
              </span>
              <span className="font-mono text-base text-emerald-deep font-bold">
                ₹0.00
              </span>
            </div>

            <div className="flex items-center justify-between pb-3">
              <span className="text-sm text-ink-secondary">
                Setup Time Per Job
              </span>
              <span className="font-mono text-base text-obsidian font-bold">
                -42%
              </span>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-surface-low text-obsidian hover:bg-surface-high transition-colors text-base font-semibold"
            >
              <span>Inspect Live Plant Twin</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
