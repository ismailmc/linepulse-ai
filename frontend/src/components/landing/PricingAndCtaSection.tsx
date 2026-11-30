"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  ShieldCheck,
  X,
} from "lucide-react";
import { bookPlantPilot } from "@/components/dashboard/api";

const MSME_FEATURES = [
  "Zero hardware required: Non-invasive MTConnect / OPC-UA",
  "Predictive tool wear drift alerts (30+ mins notice)",
  "Instant WhatsApp shift alerts for shopfloor supervisors",
  "Autonomous IATF 16949 8D dossier auto-generator",
  "48-hour remote onboarding & calibration",
];

const ENTERPRISE_FEATURES = [
  "All MSME Line Edition capabilities included",
  "120ms Google OR-Tools CP-SAT autonomous line re-dispatch",
  "Direct ERP bidirectional sync (SAP S/4HANA, Tally Prime)",
  "Dedicated on-site Industrial AI Field Engineer",
  "99.99% Edge Gateway Uptime SLA guarantee",
];

/**
 * Transparent Industrial Pricing + Final CTA Banner + Interactive Pilot Modal.
 */
export function PricingAndCtaSection() {
  const [pilotModalOpen, setPilotModalOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<
    "MSME Line Edition" | "Enterprise Cluster OS"
  >("MSME Line Edition");
  const [plantName, setPlantName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [controllers, setControllers] = useState("");
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">("annual");

  return (
    <>
      {/* Pricing Section */}
      <section
        id="pricing"
        className="w-full bg-surface-low/80 pt-24 pb-16 px-4 md:px-6 lg:px-8 scroll-mt-0"
      >
        <div className="max-w-7xl mx-auto flex flex-col gap-12">
          <div className="flex flex-col items-center text-center gap-3 max-w-2xl mx-auto">
            <span className="font-mono text-sm text-emerald-deep uppercase font-semibold tracking-wider">
              Transparent Industrial Economics
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-obsidian tracking-tight">
              No Hardware Taxes. No Per-Sensor Markups.
            </h2>
            <p className="text-base md:text-lg text-ink-secondary leading-[1.65]">
              Connect directly via software to your existing CNC controllers
              over industrial Ethernet. If we don&rsquo;t identify and prevent a
              tool breakdown within 14 days, you pay nothing.
            </p>

            {/* Billing Cycle Switcher */}
            <div className="mt-2 inline-flex items-center bg-white p-1.5 rounded-full border border-slate-200/80 shadow-sm">
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                  billingCycle === "annual"
                    ? "bg-obsidian text-white shadow-sm"
                    : "text-ink-secondary hover:text-obsidian"
                }`}
              >
                <span>Annual</span>
                <span className="font-mono text-sm px-2 py-0.5 rounded-full bg-emerald text-white">
                  Save 20%
                </span>
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  billingCycle === "monthly"
                    ? "bg-obsidian text-white shadow-sm"
                    : "text-ink-secondary hover:text-obsidian"
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto w-full">
            {/* Tier 1: MSME Line Edition */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="ceramic-card p-8 md:p-10 flex flex-col justify-between gap-8"
            >
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm px-3.5 py-1 rounded-full bg-surface-low text-obsidian font-semibold uppercase">
                    MSME Line Edition
                  </span>
                  <span className="font-mono text-sm text-ink-secondary">
                    5–15 CNC Spindles
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold font-mono tabular-nums text-obsidian tracking-tight">
                    {billingCycle === "annual" ? "₹1,50,000" : "₹15,500"}
                  </span>
                  <span className="text-base text-ink-secondary">
                    {billingCycle === "annual" ? "/ plant / year" : "/ plant / month"}
                  </span>
                </div>

                <p className="text-base text-ink-secondary">
                  Engineered for single-bay precision job shops and tier-2 auto
                  ancillary machining centers.
                </p>

                <div className="flex flex-col gap-3.5 pt-2">
                  {MSME_FEATURES.map((feat) => (
                    <div key={feat} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald shrink-0 mt-0.5" />
                      <span className="text-base text-obsidian">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedPlan("MSME Line Edition");
                  setSubmitted(false);
                  setPilotModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 w-full py-4 rounded-full bg-surface-low text-obsidian hover:bg-obsidian hover:text-white transition-all text-lg font-semibold cursor-pointer"
              >
                <span>Start 14-Day Free Trial</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>

            {/* Tier 2: Enterprise Cluster OS */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
              className="ceramic-card p-8 md:p-10 border-2 border-emerald relative flex flex-col justify-between gap-8"
            >
              <div className="absolute -top-4 left-8 px-4 py-1 rounded-full bg-emerald text-white font-mono text-sm uppercase font-semibold shadow-sm">
                Tier-1 OEM Standard
              </div>

              <div className="flex flex-col gap-6 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm px-3.5 py-1 rounded-full bg-emerald-soft text-emerald-deep font-semibold uppercase">
                    Enterprise Cluster OS
                  </span>
                  <span className="font-mono text-sm text-emerald-deep font-semibold">
                    Unlimited Spindles
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold font-mono tabular-nums text-obsidian tracking-tight">
                    {billingCycle === "annual" ? "₹4,80,000" : "₹49,500"}
                  </span>
                  <span className="text-base text-ink-secondary">
                    {billingCycle === "annual"
                      ? "/ cluster / year"
                      : "/ cluster / month"}
                  </span>
                </div>

                <p className="text-base text-ink-secondary">
                  For high-volume multi-plant auto suppliers delivering directly
                  to Tata, Mahindra, Maruti, and Bajaj.
                </p>

                <div className="flex flex-col gap-3.5 pt-2">
                  {ENTERPRISE_FEATURES.map((feat) => (
                    <div key={feat} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald shrink-0 mt-0.5" />
                      <span className="text-base font-medium text-obsidian">
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedPlan("Enterprise Cluster OS");
                  setSubmitted(false);
                  setPilotModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 w-full py-4 rounded-full bg-obsidian text-white hover:bg-slate-800 transition-all text-lg font-semibold shadow-ceramic-pill active:scale-[0.98] cursor-pointer"
              >
                <span>Schedule Enterprise Deployment</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          </div>

          {/* Pilot Guarantee Pill */}
          <div className="flex items-center justify-center">
            <div className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-surface-high shadow-sm">
              <ShieldCheck className="w-5 h-5 text-emerald shrink-0" />
              <span className="font-mono text-sm text-obsidian font-medium">
                14-Day Free Floor Trial: If our causal twin fails to catch an
                unplanned spindle event, you owe nothing.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Final High-Conversion CTA Banner */}
      <section
        id="pilot"
        className="w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden p-10 md:p-16 rounded-[28px] bg-white shadow-ceramic-lg border border-white flex flex-col items-center text-center gap-6"
        >
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-soft/45 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-cyan-soft/45 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center gap-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-low font-mono text-sm text-emerald-deep uppercase font-semibold">
              Deployment in 48 Hours
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-obsidian tracking-tight">
              Stop Paying OEM Line-Stop Penalties.
            </h2>
            <p className="text-base md:text-lg text-ink-secondary leading-[1.65]">
              Equip your plant floor with autonomous predictive dispatch. Join
              over 48 industrial clusters running zero-defect precision machining
              today.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 pt-2 w-full justify-center">
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setPilotModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-obsidian text-white hover:bg-slate-800 transition-all text-lg font-semibold shadow-ceramic-pill active:scale-[0.98] cursor-pointer"
            >
              <Calendar className="w-5 h-5" />
              <span>Schedule Plant Floor Audit</span>
            </button>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-surface-high text-obsidian hover:bg-slate-200 transition-colors text-lg font-medium"
            >
              <Download className="w-5 h-5 text-ink-secondary" />
              <span>Inspect Sample IATF 8D Report</span>
            </Link>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 pt-2 text-ink-secondary font-mono text-sm">
            <span>MTConnect Compliant</span>
            <span>•</span>
            <span>OPC-UA Ready</span>
            <span>•</span>
            <span>Fanuc / Siemens / Haas Native</span>
          </div>
        </motion.div>
      </section>

      {/* Interactive Pilot Booking Modal */}
      {pilotModalOpen && (
        <div className="fixed inset-0 z-[70] bg-obsidian/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="ceramic-tray max-w-lg w-full p-8 relative">
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setPilotModalOpen(false)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-surface-low flex items-center justify-center text-obsidian hover:bg-surface-high cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {submitted ? (
              <div className="flex flex-col items-center text-center gap-4 py-4">
                <div className="w-12 h-12 rounded-full bg-emerald-soft text-emerald-deep flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <span className="font-mono text-sm font-bold px-3.5 py-1 rounded-full bg-surface-low text-obsidian">
                  Booking Ref: {bookingRef ?? "PLT-CONFIRMED"}
                </span>
                <h3 className="text-2xl font-bold text-obsidian">
                  14-Day Pilot Request Confirmed
                </h3>
                <p className="text-base text-ink-secondary">
                  Persisted for <strong>{plantName || "your plant"}</strong> ({selectedPlan} • {billingCycle}). Our Field Engineering team will reach out within 4 hours with your MTConnect/OPC-UA onboarding checklist.
                </p>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-obsidian text-white font-semibold text-base"
                >
                  <span>Open Live Control Tower</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (submitting) return;
                  setSubmitting(true);
                  setBookingError(null);
                  try {
                    const res = await bookPlantPilot({
                      plant_name: plantName.trim(),
                      contact_email: contactEmail.trim(),
                      phone: controllers.trim() || "MTConnect/OPC-UA",
                      spindle_count:
                        selectedPlan === "Enterprise Cluster OS" ? 24 : 12,
                      plan_tier: selectedPlan,
                      billing_cycle: billingCycle,
                    });
                    setBookingRef(res.booking_id);
                    setSubmitted(true);
                  } catch (err) {
                    setBookingError(
                      err instanceof Error
                        ? err.message
                        : "Unable to submit pilot booking"
                    );
                  } finally {
                    setSubmitting(false);
                  }
                }}
                className="flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-2 pr-11">
                  <span className="font-mono text-sm text-emerald-deep uppercase font-semibold">
                    Zero-CapEx Onboarding
                  </span>
                  <span className="font-mono text-sm px-3 py-0.5 rounded-full bg-surface-low text-obsidian font-semibold">
                    {selectedPlan}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-obsidian">
                  Book Your 14-Day Plant Pilot
                </h3>
                <p className="text-base text-ink-secondary">
                  Connect 4 bottleneck CNC spindles over Ethernet in 48 hours.
                </p>
                {bookingError && (
                  <p className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2">
                    {bookingError}
                  </p>
                )}
                <input
                  required
                  type="text"
                  value={plantName}
                  onChange={(e) => setPlantName(e.target.value)}
                  placeholder="Plant / Company Name (e.g. Shriram Auto Precision)"
                  className="w-full px-4 py-3 rounded-2xl bg-surface-low border border-slate-200 text-base text-obsidian focus:outline-none focus:ring-2 focus:ring-emerald"
                />
                <input
                  required
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Work Email"
                  className="w-full px-4 py-3 rounded-2xl bg-surface-low border border-slate-200 text-base text-obsidian focus:outline-none focus:ring-2 focus:ring-emerald"
                />
                <input
                  required
                  type="text"
                  value={controllers}
                  onChange={(e) => setControllers(e.target.value)}
                  placeholder="Primary CNC Controllers (Fanuc 0i-MF, Haas VF-4, Siemens)"
                  className="w-full px-4 py-3 rounded-2xl bg-surface-low border border-slate-200 text-base text-obsidian focus:outline-none focus:ring-2 focus:ring-emerald"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 w-full py-3.5 rounded-full bg-obsidian text-white font-semibold text-lg hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? "Reserving Onboarding Slot..."
                    : "Confirm 14-Day Free Trial"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
