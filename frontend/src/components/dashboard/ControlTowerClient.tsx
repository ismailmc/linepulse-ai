"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import {
  API_BASE,
  fetchIncidentHistory,
  fetchTwinState,
  generateEightDReport,
  simulateDrift,
} from "./api";
import { CausalTwinCanvas } from "./CausalTwinCanvas";
import { ControlTowerHeader } from "./ControlTowerHeader";
import { EightDPdfDrawer } from "./EightDPdfDrawer";
import { GanttView } from "./GanttView";
import { GuidedTourModal } from "./GuidedTourModal";
import { InspectorPanel } from "./InspectorPanel";
import { ScadaStreamView } from "./ScadaStreamView";
import type {
  BeforeAfterSchedule,
  DriftScenario,
  EightDReportResponse,
  InspectorTab,
  PersonaMode,
  ReasoningStep,
  TwinStateResponse,
  ViewMode,
} from "./types";

export function ControlTowerClient() {
  const [twinState, setTwinState] = useState<TwinStateResponse | null>(null);
  const [transition, setTransition] = useState<BeforeAfterSchedule | null>(
    null
  );
  const [reasoningTrace, setReasoningTrace] = useState<ReasoningStep[]>([]);
  const [report, setReport] = useState<EightDReportResponse | null>(null);
  const [savedReports, setSavedReports] = useState<EightDReportResponse[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>("graph");
  const [personaMode, setPersonaMode] = useState<PersonaMode>("operator");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("trace");
  const [selectedMachineId, setSelectedMachineId] = useState<string>("CNC-02");
  const [targetMachine, setTargetMachine] = useState<string>("CNC-02");
  const [scenario, setScenario] = useState<DriftScenario>("OSF");

  const [isLoading, setIsLoading] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        if (!window.localStorage.getItem("linepulse_control_tower_tour_v1")) {
          setTourOpen(true);
        }
      } catch {
        // Ignore storage errors in restricted environments
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleCloseTour = useCallback(() => {
    setTourOpen(false);
    try {
      window.localStorage.setItem("linepulse_control_tower_tour_v1", "1");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleStartTour = useCallback(() => {
    setTourStep(0);
    setTourOpen(true);
  }, []);

  const handleSyncTourContext = useCallback(
    (nextView?: ViewMode, nextTab?: InspectorTab) => {
      if (nextView) setViewMode(nextView);
      if (nextTab) setInspectorTab(nextTab);
    },
    []
  );

  const loadState = useCallback(async () => {
    try {
      const data = await fetchTwinState();
      setTwinState(data);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `FastAPI Twin Disconnected (${err.message})`
          : `Unable to reach FastAPI backend at ${API_BASE}`
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const hist = await fetchIncidentHistory();
      setSavedReports(hist.reports_8d);
    } catch {
      // Non-fatal if history endpoint unavailable
    }
  }, []);

  useEffect(() => {
    let active = true;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let eventSource: EventSource | null = null;

    const poll = async () => {
      try {
        const data = await fetchTwinState();
        if (!active) return;
        setTwinState(data);
        setErrorMsg(null);
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? `FastAPI Twin Disconnected (${err.message})`
            : `Unable to reach FastAPI backend at ${API_BASE}`
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void poll();
    fetchIncidentHistory()
      .then((hist) => { if (active) setSavedReports(hist.reports_8d); })
      .catch(() => {/* non-fatal */});

    try {
      eventSource = new EventSource(`${API_BASE}/api/twin/stream`);
      eventSource.onmessage = (evt) => {
        if (!active) return;
        try {
          const parsed = JSON.parse(evt.data) as TwinStateResponse;
          setTwinState(parsed);
          setErrorMsg(null);
          setIsLoading(false);
        } catch {
          // Ignore malformed SSE frames
        }
      };
      eventSource.onerror = () => {
        eventSource?.close();
        eventSource = null;
        if (!pollTimer && active) {
          pollTimer = setInterval(() => {
            void poll();
          }, 3000);
        }
      };
    } catch {
      pollTimer = setInterval(() => {
        void poll();
      }, 3000);
    }

    return () => {
      active = false;
      eventSource?.close();
      if (pollTimer) clearInterval(pollTimer);
    };
  }, []);

  const handleToggleDrift = async () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setErrorMsg(null);
    try {
      const currentlyActive = twinState?.drift_active ?? false;
      const res = await simulateDrift({
        target_machine: targetMachine,
        scenario,
        reset: currentlyActive,
      });
      setTransition(res.drift_active ? res.schedule_transition : null);
      setReasoningTrace(res.drift_active ? res.reasoning_trace : []);
      setTwinState((prev) => ({
        timestamp: res.timestamp,
        plant_id: prev?.plant_id ?? "PITHAMPUR-LINE-A",
        drift_active: res.drift_active,
        flagged_machine: res.drift_active ? res.target_machine : null,
        oee_pct: res.drift_active ? 91.8 : 94.8,
        sla_compliance_pct: res.schedule_transition.after.on_time_delivery_pct,
        machines: res.machines,
        schedule: res.schedule_transition.after,
      }));
      setSelectedMachineId(targetMachine);
      setInspectorTab("trace");
      void loadHistory();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Simulation failed: ${err.message}`
          : "Simulation request failed"
      );
    } finally {
      setIsSimulating(false);
    }
  };

  const handleGenerateReport = async () => {
    if (isGeneratingReport) return;
    setIsGeneratingReport(true);
    setErrorMsg(null);
    try {
      const dossier = await generateEightDReport({
        machine_id: selectedMachineId || targetMachine,
        incident_id: `8D-${Math.floor(1000 + Math.random() * 9000)}`,
        include_latest_simulation: true,
      });
      setReport(dossier);
      setDrawerOpen(true);
      await loadState();
      void loadHistory();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `8D Report generation failed: ${err.message}`
          : "8D Report generation failed"
      );
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const machines = twinState?.machines ?? [];
  const selectedMachine =
    machines.find((m) => m.machine_id === selectedMachineId) ?? machines[1];
  const solverLatencyMs = transition?.solver_latency_ms ?? 118;

  return (
    <div className="lg:h-screen lg:overflow-hidden min-h-screen flex flex-col bg-[#F4F6FA] text-[#0F172A]">
      <ControlTowerHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        personaMode={personaMode}
        onPersonaModeChange={setPersonaMode}
        oeePct={twinState?.oee_pct ?? 94.8}
        slaPct={twinState?.sla_compliance_pct ?? 100}
        driftActive={twinState?.drift_active ?? false}
        lastUpdated={twinState?.timestamp ?? ""}
        onStartTour={handleStartTour}
      />

      {/* Resilient Error / Offline Banner */}
      {errorMsg && (
        <div className="max-w-[1920px] w-full mx-auto px-6 pt-4 print:hidden">
          <div className="bg-amber-50 border border-amber-300 rounded-[18px] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[15px] font-medium text-[#92400E]">
              <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={loadState}
              className="px-4 py-1.5 rounded-full bg-[#0F172A] text-white text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Connection</span>
            </button>
          </div>
        </div>
      )}

      {/* Strict 2-Column Canvas-First Main Body (70% / 30% Split) */}
      <main className="flex-1 w-full p-4 lg:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 max-w-[1920px] mx-auto min-h-0 overflow-hidden print:hidden">
        {/* Main 70% Canvas */}
        <section className="lg:col-span-8 flex flex-col min-h-0 h-full overflow-y-auto overscroll-contain">
          {isLoading && !twinState ? (
            <div className="flex-1 bg-white rounded-[28px] border border-white shadow-[0_24px_50px_-12px_rgba(15,23,42,0.08)] p-8 flex flex-col items-center justify-center gap-4">
              <RefreshCw className="w-8 h-8 text-[#06B6D4] animate-spin" />
              <p className="text-[18px] font-semibold text-[#0F172A]">
                Connecting to LinePulse Digital Twin...
              </p>
              <p className="font-mono text-[14px] text-[#475569]">
                Syncing UCI AI4I 2020 telemetry &amp; OR-Tools CP-SAT solver
              </p>
            </div>
          ) : viewMode === "graph" ? (
            <CausalTwinCanvas
              machines={machines}
              tasks={twinState?.schedule.tasks ?? []}
              driftActive={twinState?.drift_active ?? false}
              solverLatencyMs={solverLatencyMs}
              reroutedOrders={transition?.rerouted_orders ?? []}
              selectedMachineId={selectedMachineId}
              onSelectMachine={(id) => {
                setSelectedMachineId(id);
                setInspectorTab("shap");
              }}
              onToggleDrift={handleToggleDrift}
              isSimulating={isSimulating}
              personaMode={personaMode}
              targetMachine={targetMachine}
              onTargetMachineChange={setTargetMachine}
              scenario={scenario}
              onScenarioChange={setScenario}
            />
          ) : viewMode === "gantt" ? (
            <GanttView
              currentSchedule={
                twinState?.schedule ?? {
                  makespan_min: 0,
                  total_tardiness_min: 0,
                  on_time_delivery_pct: 100,
                  tasks: [],
                }
              }
              transition={transition}
              driftActive={twinState?.drift_active ?? false}
              onToggleDrift={handleToggleDrift}
              isSimulating={isSimulating}
              personaMode={personaMode}
            />
          ) : (
            <ScadaStreamView
              machines={machines}
              selectedMachineId={selectedMachineId}
              onSelectMachine={(id) => {
                setSelectedMachineId(id);
                setInspectorTab("shap");
              }}
              personaMode={personaMode}
              timestamp={twinState?.timestamp ?? ""}
            />
          )}
        </section>

        {/* Right 30% Inspector Panel */}
        <div className="lg:col-span-4 flex flex-col min-h-0 h-full overflow-hidden">
          <InspectorPanel
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            selectedMachine={selectedMachine}
            reasoningTrace={reasoningTrace}
            driftActive={twinState?.drift_active ?? false}
            solverLatencyMs={solverLatencyMs}
            report={report}
            savedReports={savedReports}
            onSelectSavedReport={(rep) => {
              setReport(rep);
              setDrawerOpen(true);
            }}
            isGeneratingReport={isGeneratingReport}
            onGenerateReport={handleGenerateReport}
            personaMode={personaMode}
          />
        </div>
      </main>

      {/* Slide-over Printable A4 IATF 16949 8D PDF Drawer */}
      <EightDPdfDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        report={report}
      />

      {/* First-Time User Guided Tour */}
      <GuidedTourModal
        open={tourOpen}
        stepIndex={tourStep}
        onStepChange={setTourStep}
        onClose={handleCloseTour}
        onSyncContext={handleSyncTourContext}
      />
    </div>
  );
}
