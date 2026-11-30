"use client";

import { ArrowRight, CheckCircle2, Clock, Zap } from "lucide-react";
import type {
  BeforeAfterSchedule,
  GanttTask,
  PersonaMode,
  ScheduleSnapshot,
} from "./types";

interface GanttViewProps {
  currentSchedule: ScheduleSnapshot;
  transition: BeforeAfterSchedule | null;
  driftActive: boolean;
  onToggleDrift: () => void;
  isSimulating: boolean;
  personaMode: PersonaMode;
}

const MACHINE_LANES = ["CNC-01", "CNC-02", "CNC-03", "CNC-04"];

function ScheduleBoard({
  title,
  badge,
  badgeClass,
  snapshot,
  personaMode,
}: {
  title: string;
  badge: string;
  badgeClass: string;
  snapshot: ScheduleSnapshot;
  personaMode: PersonaMode;
}) {
  const maxMin = Math.max(
    130,
    snapshot.makespan_min + 10,
    ...snapshot.tasks.map((t) => t.end_min + 10)
  );

  return (
    <div className="bg-[#EFF3FF]/70 rounded-[22px] p-5 border border-slate-200/70 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 className="text-[18px] font-bold text-[#0F172A]">{title}</h3>
          <span
            className={`font-mono text-[14px] font-semibold px-3 py-0.5 rounded-full ${badgeClass}`}
          >
            {badge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-[14px] text-[#475569]">
          <span>
            Makespan:{" "}
            <strong className="text-[#0F172A]">{snapshot.makespan_min}m</strong>
          </span>
          <span>
            Tardiness:{" "}
            <strong
              className={
                snapshot.total_tardiness_min > 0
                  ? "text-[#EF4444]"
                  : "text-[#065F46]"
              }
            >
              {snapshot.total_tardiness_min}m
            </strong>
          </span>
          <span>
            OTD:{" "}
            <strong className="text-[#065F46]">
              {snapshot.on_time_delivery_pct.toFixed(0)}%
            </strong>
          </span>
        </div>
      </div>

      {/* Lane Grid */}
      <div className="flex flex-col gap-3">
        {MACHINE_LANES.map((machineId) => {
          const laneTasks = snapshot.tasks.filter(
            (t) => t.machine_id === machineId
          );

          return (
            <div
              key={machineId}
              className="bg-white rounded-[16px] p-3.5 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="w-28 shrink-0 flex items-center gap-2">
                <span className="font-mono text-[15px] font-bold text-[#0F172A]">
                  {machineId}
                </span>
              </div>

              <div className="relative flex-1 min-h-[54px] bg-[#F4F6FA] rounded-[12px] p-1.5 flex items-center overflow-hidden">
                {laneTasks.length === 0 ? (
                  <span className="font-mono text-[14px] text-[#64748B] px-3">
                    Idle / Isolated Buffer
                  </span>
                ) : (
                  laneTasks.map((task: GanttTask) => {
                    const leftPct = Math.max(
                      0,
                      Math.min(82, (task.start_min / maxMin) * 100)
                    );
                    const rawWidthPct = (task.duration_min / maxMin) * 100;
                    const widthPct = Math.max(
                      12,
                      Math.min(100 - leftPct - 1, rawWidthPct)
                    );

                    const barCls =
                      task.status === "REROUTED"
                        ? "bg-[#CFFAFE] border-[#06B6D4] text-[#155E75]"
                        : task.status === "THREATENED"
                        ? "bg-red-100 border-[#EF4444] text-red-900"
                        : "bg-[#D1FAE5] border-[#10B981] text-[#065F46]";

                    return (
                      <div
                        key={`${task.order_id}-${task.machine_id}`}
                        style={{
                          left: `${leftPct.toFixed(2)}%`,
                          width: `${widthPct.toFixed(2)}%`,
                        }}
                        title={`${task.oem_customer} (${task.start_min}–${task.end_min}m)`}
                        className={`absolute top-1.5 bottom-1.5 rounded-[10px] border px-2.5 flex items-center justify-between gap-1.5 shadow-sm overflow-hidden ${barCls}`}
                      >
                        <span className="font-semibold text-[14px] truncate">
                          {task.oem_customer}
                        </span>
                        <span className="font-mono text-[14px] font-bold shrink-0">
                          {personaMode === "engineer"
                            ? `${task.start_min}–${task.end_min}m`
                            : `${task.duration_min}m`}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GanttView({
  currentSchedule,
  transition,
  driftActive,
  onToggleDrift,
  isSimulating,
  personaMode,
}: GanttViewProps) {
  return (
    <div className="flex-1 bg-white rounded-[28px] border border-white shadow-[0_24px_50px_-12px_rgba(15,23,42,0.08),0_4px_16px_-2px_rgba(15,23,42,0.02)] p-6 lg:p-8 flex flex-col gap-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
              Google OR-Tools CP-SAT Schedule Optimizer
            </h2>
            {transition && (
              <span className="font-mono text-[14px] font-bold bg-[#CFFAFE] text-[#155E75] px-3 py-0.5 rounded-full">
                {transition.solver_status} •{" "}
                {Math.round(transition.solver_latency_ms)}ms
              </span>
            )}
          </div>
          <p className="text-[17px] text-[#475569] mt-1">
            Deterministic Before/After dispatch comparison protecting Tier-1
            OEM delivery windows.
          </p>
        </div>

        <button
          type="button"
          disabled={isSimulating}
          onClick={onToggleDrift}
          className={`px-5 py-2.5 rounded-full font-semibold text-[15px] shadow-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
            driftActive
              ? "bg-[#0F172A] text-white hover:bg-slate-800"
              : "bg-[#F59E0B] text-[#0F172A] hover:bg-amber-600"
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>
            {driftActive
              ? "Reset to Baseline Schedule"
              : "Inject Drift & Run CP-SAT"}
          </span>
        </button>
      </div>

      {/* Transition Summary Banner */}
      {driftActive && transition ? (
        <div className="bg-[#D1FAE5]/60 border border-[#10B981]/30 rounded-[18px] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#065F46] shrink-0" />
            <div className="text-[16px] text-[#065F46] font-medium">
              Rerouted{" "}
              <strong className="font-mono">
                {transition.rerouted_orders.join(", ") || "TATA-EV-420"}
              </strong>{" "}
              from <strong>{transition.source_machine}</strong>{" "}
              <ArrowRight className="inline w-4 h-4 mx-1" />{" "}
              <strong>{transition.destination_machine}</strong> with{" "}
              <strong>₹0 SLA penalty</strong>.
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono text-[14px] font-bold text-[#065F46] bg-white px-3.5 py-1 rounded-full">
            <Clock className="w-4 h-4" />
            <span>{Math.round(transition.solver_latency_ms)}ms Solve</span>
          </div>
        </div>
      ) : null}

      {/* Before & After Comparison */}
      <div className="flex flex-col gap-5">
        {transition && driftActive ? (
          <>
            <ScheduleBoard
              title="Before Reroute (Baseline Threatened)"
              badge={`${transition.source_machine ?? "CNC-02"} Degraded`}
              badgeClass="bg-red-100 text-red-800"
              snapshot={transition.before}
              personaMode={personaMode}
            />
            <ScheduleBoard
              title="After CP-SAT Optimization"
              badge="Zero Tardiness"
              badgeClass="bg-[#D1FAE5] text-[#065F46]"
              snapshot={transition.after}
              personaMode={personaMode}
            />
          </>
        ) : (
          <ScheduleBoard
            title="Active Production Schedule"
            badge={
              driftActive
                ? `${transition?.source_machine ?? "CNC-02"} Isolated • Rerouted`
                : "All Workcells Nominal"
            }
            badgeClass={
              driftActive
                ? "bg-[#CFFAFE] text-[#155E75]"
                : "bg-[#D1FAE5] text-[#065F46]"
            }
            snapshot={currentSchedule}
            personaMode={personaMode}
          />
        )}
      </div>
    </div>
  );
}
