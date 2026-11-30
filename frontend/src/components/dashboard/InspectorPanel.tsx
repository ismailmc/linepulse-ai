"use client";

import {
  Bot,
  CheckCircle2,
  Download,
  Lock,
  RefreshCw,
  ShieldCheck,
  Verified,
} from "lucide-react";
import type {
  EightDReportResponse,
  InspectorTab,
  MachineState,
  PersonaMode,
  ReasoningStep,
} from "./types";

interface InspectorPanelProps {
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  selectedMachine: MachineState | undefined;
  reasoningTrace: ReasoningStep[];
  driftActive: boolean;
  solverLatencyMs: number;
  report: EightDReportResponse | null;
  savedReports?: EightDReportResponse[];
  onSelectSavedReport?: (rep: EightDReportResponse) => void;
  isGeneratingReport: boolean;
  onGenerateReport: () => void;
  personaMode: PersonaMode;
}

const DEFAULT_TRACE: ReasoningStep[] = [
  {
    stage: "Watcher",
    title: "Watcher Agent",
    summary:
      "Monitoring CNC-01 to CNC-04 harmonic vibration & tool wear telemetry at <2ms edge ingest.",
    metrics: { badge: "T-14m" },
  },
  {
    stage: "Simulator",
    title: "Simulator Agent",
    summary:
      "OR-Tools CP-SAT standby buffer verified on CNC-03 for zero-changeover OEM protection.",
    metrics: { badge: "118ms" },
  },
  {
    stage: "Planner",
    title: "Planner Agent",
    summary:
      "SAP S/4HANA dispatch synchronized. Zero OEM line-stop debit penalty exposure.",
    metrics: { badge: "SAP S/4" },
  },
];

export function InspectorPanel({
  activeTab,
  onTabChange,
  selectedMachine,
  reasoningTrace,
  driftActive,
  solverLatencyMs,
  report,
  savedReports = [],
  onSelectSavedReport,
  isGeneratingReport,
  onGenerateReport,
  personaMode,
}: InspectorPanelProps) {
  const traceToRender =
    reasoningTrace.length > 0 ? reasoningTrace : DEFAULT_TRACE;

  const shapItems = selectedMachine?.prediction.shap_attributions ?? [];
  const maxAbsShap = Math.max(
    0.01,
    ...shapItems.map((s) => Math.abs(s.shap_value))
  );

  const tabs: { id: InspectorTab; label: string }[] = [
    { id: "trace", label: "Agent Trace" },
    { id: "shap", label: "SHAP Cause" },
    { id: "audit", label: "8D Audit" },
  ];

  return (
    <aside
      data-tour="inspector-panel"
      className="bg-white rounded-[28px] border border-white p-6 shadow-[0_24px_50px_-12px_rgba(15,23,42,0.08),0_4px_16px_-2px_rgba(15,23,42,0.02)] flex flex-col justify-between gap-4 h-full min-h-0 overflow-hidden"
    >
      {/* Top Header & Tab Switcher */}
      <div className="flex flex-col gap-4 flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Bot className="w-6 h-6 text-[#0F172A]" />
            <h2 className="text-[20px] font-bold text-[#0F172A] tracking-tight">
              Intelligence Inspector
            </h2>
          </div>
          <span className="font-mono text-[14px] font-semibold text-[#065F46] bg-[#D1FAE5] px-3 py-0.5 rounded-full">
            Autonomous
          </span>
        </div>

        {/* Segmented 3-Tab Pill Switcher */}
        <div
          role="tablist"
          aria-label="Intelligence Inspector Tabs"
          className="grid grid-cols-3 p-1 bg-[#EFF3FF] rounded-[16px] border border-slate-200/70 text-center"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`py-2 px-2 rounded-[12px] text-[14px] font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-white text-[#0F172A] shadow-sm"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Agent Trace */}
        {activeTab === "trace" && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-[16px] font-semibold text-[#0F172A]">
                Autonomous Reasoning Sequence
              </span>
              <span className="font-mono text-[14px] text-[#475569]">
                3 Agents
              </span>
            </div>

            <div className="flex flex-col gap-5">
              {traceToRender.map((step, idx) => {
                const isLast = idx === traceToRender.length - 1;
                const iconWrap =
                  step.stage === "Watcher"
                    ? "bg-[#D1FAE5] text-[#065F46]"
                    : step.stage === "Simulator"
                    ? "bg-[#CFFAFE] text-[#155E75]"
                    : "bg-[#0F172A] text-white";

                const badgeText =
                  step.stage === "Simulator"
                    ? `${Math.round(solverLatencyMs)}ms`
                    : String(
                        step.metrics?.badge ??
                          (step.stage === "Watcher" ? "LIVE" : "SAP S/4")
                      );

                return (
                  <div
                    key={`${step.stage}-${idx}`}
                    className="flex items-start gap-3.5"
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm ${iconWrap}`}
                      >
                        {step.stage === "Watcher" ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : step.stage === "Simulator" ? (
                          <RefreshCw className="w-5 h-5" />
                        ) : (
                          <Verified className="w-5 h-5" />
                        )}
                      </div>
                      {!isLast && (
                        <div className="w-0.5 h-14 bg-[#DFE9FC] my-1.5" />
                      )}
                    </div>

                    <div className="flex-1 pt-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[17px] font-bold text-[#0F172A]">
                          {step.stage} Agent
                        </span>
                        <span className="font-mono text-[14px] font-semibold text-[#475569] bg-[#EFF3FF] px-2.5 py-0.5 rounded-full">
                          {badgeText}
                        </span>
                      </div>
                      <p className="text-[17px] leading-[1.55] text-[#475569] mt-1">
                        {step.summary}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: SHAP Cause */}
        {activeTab === "shap" && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-[16px] font-semibold text-[#0F172A]">
                Root-Cause Attribution
              </span>
              <span
                className={`font-mono text-[14px] font-bold ${
                  driftActive && (selectedMachine?.status === "CRITICAL" || selectedMachine?.status === "DRIFT_WARNING")
                    ? "text-[#EF4444]"
                    : "text-[#0F172A]"
                }`}
              >
                {selectedMachine?.machine_id ?? "—"} Spindle
              </span>
            </div>

            {selectedMachine && (
              <div className="bg-[#EFF3FF] rounded-[18px] p-3.5 flex items-center justify-between font-mono text-[14px]">
                <span className="text-[#475569]">
                  Failure Prob:{" "}
                  <strong
                    className={
                      selectedMachine.prediction.failure_probability >= 0.5
                        ? "text-[#EF4444]"
                        : "text-[#065F46]"
                    }
                  >
                    {(
                      selectedMachine.prediction.failure_probability * 100
                    ).toFixed(1)}
                    %
                  </strong>
                </span>
                <span className="text-[#475569]">
                  Mode:{" "}
                  <strong className="text-[#0F172A]">
                    {selectedMachine.prediction.predicted_failure_mode}
                  </strong>
                </span>
              </div>
            )}

            <div className="flex flex-col gap-4 pt-1">
              {shapItems.map((item, idx) => {
                const pct = Math.max(
                  6,
                  Math.round((Math.abs(item.shap_value) / maxAbsShap) * 100)
                );
                const isRisk = item.impact_direction === "increases_risk";

                return (
                  <div key={item.feature}>
                    <div className="flex justify-between items-baseline text-[15px] mb-1.5 gap-2">
                      <span className="font-semibold text-[#0F172A]">
                        {item.feature}
                        {personaMode === "engineer" && (
                          <span className="font-mono text-[14px] text-[#475569] ml-1.5">
                            ({item.value.toFixed(1)})
                          </span>
                        )}
                      </span>
                      <span
                        className={`font-mono text-[14px] font-bold ${
                          isRisk && idx === 0
                            ? "text-[#EF4444]"
                            : isRisk
                            ? "text-[#06B6D4]"
                            : "text-[#065F46]"
                        }`}
                      >
                        {item.shap_value >= 0 ? "+" : ""}
                        {item.shap_value.toFixed(2)}
                      </span>
                    </div>
                    <div className="relative w-full bg-[#DFE9FC] h-3 rounded-full overflow-hidden flex items-center">
                      <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-400/60 z-10" />
                      {isRisk ? (
                        <div
                          style={{
                            marginLeft: "50%",
                            width: `${Math.max(4, Math.round(pct / 2))}%`,
                          }}
                          className={`h-full rounded-r-full transition-all duration-500 ${
                            idx === 0 ? "bg-[#EF4444]" : "bg-[#F59E0B]"
                          }`}
                        />
                      ) : (
                        <div
                          style={{
                            marginLeft: `${Math.max(0, 50 - Math.max(4, Math.round(pct / 2)))}%`,
                            width: `${Math.max(4, Math.round(pct / 2))}%`,
                          }}
                          className="h-full rounded-l-full bg-[#10B981] transition-all duration-500"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: 8D Audit */}
        {activeTab === "audit" && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-[16px] font-semibold text-[#0F172A]">
                Standardized 8D Report
              </span>
              <span className="font-mono text-[14px] text-[#065F46] font-bold">
                {report ? "GENERATED" : "READY"}
              </span>
            </div>

            <div className="bg-[#EFF3FF] p-4 rounded-[18px] flex flex-col gap-3 text-[15px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#475569]">Containment (D3):</span>
                <span className="font-semibold text-[#065F46] text-right">
                  {driftActive
                    ? "Active (Rerouted to CNC-03)"
                    : "Standby Verified"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#475569]">Root Cause (D4):</span>
                <span className="font-semibold text-[#0F172A] text-right">
                  {selectedMachine?.prediction.predicted_failure_mode ??
                    "Bearing Micro-Pitting"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#475569]">Corrective (D5):</span>
                <span className="font-semibold text-[#0F172A] text-right">
                  Toolhead Swap at Shift End
                </span>
              </div>
            </div>

            <p className="text-[16px] text-[#475569]">
              Click below to compile and preview the full printable A4 IATF
              16949:2016 D1–D8 compliance dossier.
            </p>

            {savedReports.length > 0 && (
              <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                <span className="font-mono text-[14px] font-bold uppercase tracking-wider text-[#475569]">
                  Saved 8D Archive ({savedReports.length})
                </span>
                <div className="flex flex-col gap-2">
                  {savedReports.slice(0, 4).map((rep, idx) => (
                    <button
                      key={`${rep.incident_id}-${idx}`}
                      type="button"
                      onClick={() => onSelectSavedReport?.(rep)}
                      className="text-left bg-white hover:bg-[#EFF3FF] border border-slate-200/80 rounded-[14px] px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[14px] font-bold text-[#0F172A] truncate">
                          {rep.incident_id} • {rep.machine_id}
                        </div>
                        <div className="text-[14px] text-[#475569] truncate">
                          {new Date(rep.generated_at).toLocaleTimeString()}
                        </div>
                      </div>
                      <span className="font-mono text-[14px] font-semibold text-[#065F46] shrink-0">
                        Open →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Pinned Action Area */}
      <div className="flex flex-col gap-4 pt-5 border-t border-slate-200/70">
        {/* IATF 16949 Compliance Badge with SHA-256 seal */}
        <div className="bg-[#EFF3FF] border border-slate-200/70 p-4 rounded-[18px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[12px] bg-[#D1FAE5] flex items-center justify-center text-[#065F46] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[15px] font-bold text-[#0F172A]">
                  IATF 16949:2016
                </span>
                <span className="font-mono text-[14px] font-bold bg-[#D1FAE5] text-[#065F46] px-2 py-0.5 rounded-full">
                  Compliant
                </span>
              </div>
              <span className="font-mono text-[14px] text-[#475569] block mt-0.5">
                SHA-256: 4f9e...2036
              </span>
            </div>
          </div>
          <Lock className="w-5 h-5 text-[#10B981] shrink-0" />
        </div>

        {/* Large Solid Obsidian CTA Button */}
        <button
          type="button"
          data-tour="generate-8d"
          disabled={isGeneratingReport}
          onClick={onGenerateReport}
          className="w-full py-3.5 px-6 bg-[#0F172A] hover:bg-slate-800 active:scale-[0.99] text-white text-[16px] font-semibold rounded-[18px] shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
        >
          {isGeneratingReport ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Compiling 8D Audit Package...</span>
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              <span>Generate IATF 8D PDF</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
