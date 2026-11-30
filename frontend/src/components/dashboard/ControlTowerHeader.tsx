"use client";

import Link from "next/link";
import {
  Activity,
  Cpu,
  Factory,
  GanttChartSquare,
  HelpCircle,
  Network,
  Radio,
  UserCheck,
  Wrench,
} from "lucide-react";
import type { PersonaMode, ViewMode } from "./types";

interface ControlTowerHeaderProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  personaMode: PersonaMode;
  onPersonaModeChange: (mode: PersonaMode) => void;
  oeePct: number;
  slaPct: number;
  driftActive: boolean;
  lastUpdated: string;
  onStartTour?: () => void;
}

export function ControlTowerHeader({
  viewMode,
  onViewModeChange,
  personaMode,
  onPersonaModeChange,
  oeePct,
  slaPct,
  driftActive,
  lastUpdated,
  onStartTour,
}: ControlTowerHeaderProps) {
  const formattedTime = (() => {
    if (!lastUpdated) return "LIVE";
    try {
      const d = new Date(lastUpdated);
      return `${String(d.getUTCHours()).padStart(2, "0")}:${String(
        d.getUTCMinutes()
      ).padStart(2, "0")} UTC`;
    } catch {
      return "LIVE";
    }
  })();

  const views: { id: ViewMode; label: string; icon: typeof Network }[] = [
    { id: "graph", label: "Causal Twin Graph", icon: Network },
    { id: "gantt", label: "CP-SAT Gantt", icon: GanttChartSquare },
    { id: "scada", label: "SCADA Stream", icon: Radio },
  ];

  return (
    <header className="w-full h-[68px] bg-white/95 backdrop-blur-xl border-b border-slate-200/70 px-4 lg:px-5 flex items-center justify-between gap-2 z-40 shrink-0 sticky top-0">
      {/* Left: LinePulse AI logo & Plant Context */}
      <div className="flex items-center gap-3 shrink-0">
        <Link
          href="/"
          className="flex items-center gap-2 group focus:outline-none"
          title="Back to LinePulse AI Overview"
        >
          <div className="w-9 h-9 rounded-[14px] bg-[#0F172A] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[19px] font-bold tracking-tight text-[#0F172A]">
              LinePulse
            </span>
            <span className="font-mono text-[14px] font-bold text-[#475569] uppercase tracking-wider bg-[#EFF3FF] px-2 py-0.5 rounded-md">
              AI
            </span>
          </div>
        </Link>

        <div className="h-5 w-px bg-slate-200 hidden 2xl:block" />

        <div className="hidden 2xl:flex items-center gap-2 bg-[#EFF3FF]/90 border border-slate-200/70 px-3.5 py-1.5 rounded-full whitespace-nowrap">
          <Factory className="w-4 h-4 text-[#10B981]" />
          <span className="text-[14px] font-semibold text-[#0F172A]">
            Pithampur Precision Unit-02
          </span>
          <span className="text-slate-400 text-[14px]">•</span>
          <span className="text-[14px] font-medium text-[#475569]">
            Line 4
          </span>
        </div>
      </div>

      {/* Center: Segmented Pill View Toggle */}
      <nav
        aria-label="Control Tower Views"
        data-tour="view-switcher"
        className="flex items-center bg-[#EFF3FF] p-1 rounded-full border border-slate-200/70 shrink-0"
      >
        {views.map((v) => {
          const Icon = v.icon;
          const active = viewMode === v.id;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onViewModeChange(v.id)}
              className={`px-3 py-1.5 rounded-full text-[14px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-[#0F172A] text-white shadow-sm"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{v.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: Operator/Engineer Toggle, Live Sync, KPI Pills, Tour */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Operator / Engineer Toggle */}
        <div
          role="group"
          aria-label="Persona Mode"
          className="hidden md:flex items-center bg-[#EFF3FF] p-1 rounded-full border border-slate-200/70"
        >
          <button
            type="button"
            onClick={() => onPersonaModeChange("operator")}
            className={`px-2.5 py-1 rounded-full text-[14px] font-semibold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              personaMode === "operator"
                ? "bg-white text-[#0F172A] shadow-sm"
                : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            <span>Operator</span>
          </button>
          <button
            type="button"
            onClick={() => onPersonaModeChange("engineer")}
            className={`px-2.5 py-1 rounded-full text-[14px] font-semibold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              personaMode === "engineer"
                ? "bg-white text-[#0F172A] shadow-sm"
                : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            <Wrench className="w-4 h-4 shrink-0" />
            <span>Engineer</span>
          </button>
        </div>

        {/* Live Sync Indicator */}
        <div className="hidden xl:flex items-center gap-1.5 bg-[#EFF3FF] px-3 py-1.5 rounded-full border border-slate-200/70 whitespace-nowrap">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                driftActive ? "bg-[#F59E0B]" : "bg-[#10B981]"
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                driftActive ? "bg-[#F59E0B]" : "bg-[#10B981]"
              }`}
            />
          </span>
          <span
            className={`font-mono text-[14px] font-semibold ${
              driftActive ? "text-[#92400E]" : "text-[#065F46]"
            }`}
          >
            {formattedTime}
          </span>
        </div>

        {/* KPI Pills */}
        <div className="hidden sm:flex items-center gap-1.5 bg-[#EFF3FF] px-3 py-1.5 rounded-full border border-slate-200/70 whitespace-nowrap">
          <Activity className="w-4 h-4 text-[#06B6D4] shrink-0" />
          <span className="text-[14px] text-[#475569] font-medium">OEE</span>
          <span className="font-mono text-[14px] font-bold text-[#0F172A]">
            {oeePct.toFixed(1)}%
          </span>
        </div>

        <div className="hidden 2xl:flex items-center gap-2 bg-[#D1FAE5]/60 px-3 py-1.5 rounded-full border border-[#10B981]/30 whitespace-nowrap">
          <span className="text-[14px] text-[#065F46] font-medium">
            OEM SLA
          </span>
          <span className="font-mono text-[14px] font-bold text-[#065F46]">
            {slaPct.toFixed(0)}%
          </span>
        </div>

        {onStartTour && (
          <button
            type="button"
            onClick={onStartTour}
            title="Start Guided Tour"
            className="px-3 py-1.5 rounded-full bg-[#EFF3FF] hover:bg-[#DFE9FC] border border-slate-200/70 text-[14px] font-semibold text-[#0F172A] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4 text-[#06B6D4] shrink-0" />
            <span>Tour</span>
          </button>
        )}
      </div>
    </header>
  );
}
