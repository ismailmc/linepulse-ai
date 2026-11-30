"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "motion/react";
import { Activity, ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Platform", href: "#platform" },
  { label: "8D Compliance", href: "#three-engines" },
  { label: "ROI Calculator", href: "#roi-ledger" },
  { label: "Causal Twin", href: "#causal-twin" },
  { label: "Case Study", href: "#case-study" },
  { label: "Pricing", href: "#pricing" },
];

/**
 * Floating 2036 Spatial Ceramic navigation pill with GPU-composited scroll progress indicator
 * and active section pill highlight.
 */
export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("#platform");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.slice(1));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveHash(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-emerald z-[60] origin-left shadow-[0_0_12px_rgba(16,185,129,0.75)] pointer-events-none"
        style={{ scaleX }}
      />
      <header className="fixed top-0 left-0 w-full z-50 px-4 md:px-6 lg:px-8 pt-4 pointer-events-none">
        <div className="max-w-7xl mx-auto pointer-events-auto">
          <div className="ceramic-nav-pill px-4 md:px-5 py-2.5 flex items-center justify-between gap-2">
            {/* Brand */}
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <div className="w-9 h-9 rounded-full bg-obsidian flex items-center justify-center shadow-inner">
                <Activity className="w-4 h-4 text-white" strokeWidth={2.4} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[20px] font-bold tracking-tight text-obsidian">
                  LinePulse
                </span>
                <span className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-low text-ink-secondary font-mono text-sm font-semibold uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
                  v3.6 OS
                </span>
              </div>
            </Link>

            {/* Center Anchor Links */}
            <nav className="hidden xl:flex items-center gap-0.5 shrink-0">
              {NAV_LINKS.map((item) => {
                const isActive = activeHash === item.href;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setActiveHash(item.href)}
                    className={`relative px-2.5 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? "text-obsidian font-semibold"
                        : "text-ink-secondary hover:text-obsidian"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={{
                          duration: 0.35,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute inset-0 rounded-full bg-surface-low -z-10"
                      />
                    )}
                    {item.label}
                  </a>
                );
              })}
            </nav>

            {/* Action CTAs */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/dashboard"
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold text-obsidian bg-surface-low hover:bg-surface-high transition-colors whitespace-nowrap"
              >
                <span>Control Tower</span>
                <ArrowUpRight className="w-4 h-4 text-emerald shrink-0" />
              </Link>
              <a
                href="#pricing"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-obsidian text-white hover:bg-slate-800 transition-all active:scale-[0.98] shadow-ceramic-pill text-sm font-semibold whitespace-nowrap"
              >
                <span>Book Plant Pilot</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
              <button
                type="button"
                aria-label="Toggle navigation menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="xl:hidden w-9 h-9 rounded-full bg-surface-low flex items-center justify-center text-obsidian"
              >
                {mobileOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Menu className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="xl:hidden mt-2 p-4 ceramic-card flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-full text-base font-medium text-obsidian hover:bg-surface-low"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-full text-base font-semibold text-emerald-deep bg-emerald-soft flex items-center justify-between"
              >
                <span>Launch Live Control Tower</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
