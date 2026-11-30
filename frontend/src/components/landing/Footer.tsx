import Link from "next/link";

const FOOTER_COLUMNS = [
  {
    heading: "Platform & Algorithms",
    links: [
      { label: "High-Frequency Spindle Telemetry", href: "#platform" },
      { label: "Causal Kinematic Twins", href: "#causal-twin" },
      { label: "OR-Tools Schedule Optimizer", href: "#three-engines" },
      { label: "Edge Micro-Inference Mesh", href: "#three-engines" },
    ],
  },
  {
    heading: "OEM Standards & Compliance",
    links: [
      { label: "IATF 16949 8D Remediation", href: "#three-engines" },
      { label: "Automated Ishikawa Generation", href: "/dashboard" },
      { label: "PPAP Level 3 Traceability", href: "/dashboard" },
      { label: "ISO 26262 ASIL-D Audit Trails", href: "/dashboard" },
    ],
  },
  {
    heading: "Industrial Case Studies",
    links: [
      { label: "Pithampur Tier-1 Axle Plant", href: "#case-study" },
      { label: "Chennai Engine Block Line", href: "#case-study" },
      { label: "Pune 5-Axis Defense Precision", href: "#case-study" },
      { label: "OEE Recovery Validation", href: "#roi-ledger" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "Mission & Engineering Labs", href: "#platform" },
      { label: "Live Mission Control", href: "/dashboard" },
      { label: "Deployment Engineers", href: "#pilot" },
      { label: "Transparent Plant Pricing", href: "#pricing" },
    ],
  },
];

/**
 * Spatial Ceramic footer with gateway operational status pill.
 */
export function Footer() {
  return (
    <footer className="w-full bg-surface-low pt-14 pb-16 border-t border-white">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-slate-200/70">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className="flex flex-col gap-3">
              <span className="font-mono text-sm text-obsidian uppercase tracking-wider font-semibold">
                {col.heading}
              </span>
              {col.links.map((item) =>
                item.href.startsWith("/") ? (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="text-sm text-ink-secondary hover:text-obsidian transition-colors"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    className="text-sm text-ink-secondary hover:text-obsidian transition-colors"
                  >
                    {item.label}
                  </a>
                )
              )}
            </div>
          ))}
        </div>

        <div className="pt-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-ink-secondary">
              © 2036 LinePulse Technologies Inc. Zero-hardware industrial
              intelligence for Bharat &amp; Global precision machining.
            </p>
            <p className="font-mono text-sm text-ink-muted">
              Proprietary Edge-to-CP-SAT telemetry mesh. Patented causal graph
              inference engine.
            </p>
          </div>
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface-high shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald shadow-[0_0_12px_rgba(16,185,129,0.6)] animate-pulse" />
            <span className="font-mono text-sm text-obsidian font-medium">
              All 482 Plant Gateways Operational (120ms CP-SAT Active)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
