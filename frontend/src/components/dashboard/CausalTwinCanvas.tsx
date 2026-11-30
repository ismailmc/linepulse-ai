"use client";

import "@xyflow/react/dist/style.css";

import { useCallback, useMemo, useState } from "react";
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  type Edge,
  type EdgeProps,
  getBezierPath,
  Handle,
  type Node,
  type NodeProps,
  type OnNodesChange,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import {
  AlertTriangle,
  Maximize2,
  RotateCcw,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type {
  DriftScenario,
  GanttTask,
  MachineState,
  PersonaMode,
} from "./types";

interface CncNodeData extends Record<string, unknown> {
  machine: MachineState;
  personaMode: PersonaMode;
  selected: boolean;
  onSelect: (machineId: string) => void;
}

interface OrderNodeData extends Record<string, unknown> {
  task: GanttTask;
  isRerouted: boolean;
  rerouteDestination: string;
}

interface CausalEdgeData extends Record<string, unknown> {
  variant: "nominal" | "hazard" | "reroute";
}

function CncMachineNode({ data }: NodeProps<Node<CncNodeData>>) {
  const { machine, personaMode, selected, onSelect } = data;
  const [hovered, setHovered] = useState(false);
  const isCritical =
    machine.status === "CRITICAL" || machine.status === "DRIFT_WARNING";
  const isStandby = machine.status === "STANDBY_ACTIVE";

  const borderClass = isCritical
    ? "border-2 border-[#EF4444] ring-4 ring-[#EF4444]/15 shadow-[0_10px_28px_rgba(239,68,68,0.14)]"
    : isStandby
    ? "border-2 border-[#06B6D4] shadow-[0_8px_24px_rgba(6,182,212,0.16)]"
    : selected
    ? "border-2 border-[#0F172A] shadow-[0_8px_24px_rgba(15,23,42,0.1)]"
    : "border border-slate-200/80 shadow-[0_6px_18px_rgba(15,23,42,0.04)] hover:border-[#10B981]";

  const badge = isCritical
    ? {
        label: "Spindle Drift",
        cls: "bg-red-100 text-red-800 animate-pulse",
      }
    : isStandby
    ? {
        label: "Standby Reroute",
        cls: "bg-[#CFFAFE] text-[#155E75]",
      }
    : {
        label: "Nominal",
        cls: "bg-[#D1FAE5] text-[#065F46]",
      };

  const wearPct = Math.min(
    99,
    Math.round((machine.telemetry.tool_wear_min / 240) * 100)
  );

  return (
    <div
      onClick={() => onSelect(machine.machine_id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`w-[344px] bg-white rounded-[20px] px-4 py-3 transition-all duration-200 cursor-pointer select-none ${borderClass} ${
        hovered ? "shadow-[0_20px_44px_rgba(15,23,42,0.16)]" : ""
      }`}
    >
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-[#0F172A] !border-2 !border-white"
      />

      {/* Compact Always-Visible Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`text-[17px] font-bold tracking-tight whitespace-nowrap ${
              isCritical ? "text-[#EF4444]" : "text-[#0F172A]"
            }`}
          >
            {machine.machine_id}
          </span>
          <span className="font-mono text-[14px] text-[#475569] whitespace-nowrap">
            {Math.round(machine.telemetry.rotational_speed_rpm).toLocaleString()} RPM
          </span>
        </div>
        <span
          className={`font-mono text-[14px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${badge.cls}`}
        >
          {badge.label}
        </span>
      </div>

      {/* Hover-Expanded Details */}
      {hovered && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-col gap-2">
          <div className="text-[14px] text-[#475569] font-medium">
            {machine.name}
          </div>
          <div className="flex items-center justify-between gap-2 font-mono text-[14px] font-medium">
            <span className={isCritical ? "text-[#EF4444] font-bold" : "text-[#475569]"}>
              {machine.telemetry.torque_nm.toFixed(1)} Nm
            </span>
            <span className="text-slate-300">•</span>
            <span
              className={
                isCritical
                  ? "text-[#EF4444] font-bold"
                  : isStandby
                  ? "text-[#06B6D4] font-semibold"
                  : "text-[#065F46] font-semibold"
              }
            >
              {isStandby ? "Headroom 9.4%" : `Wear ${wearPct}%`}
            </span>
          </div>

          {personaMode === "engineer" && (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-mono text-[14px] text-[#475569]">
              <span>
                P(Fail):{" "}
                <strong
                  className={
                    machine.prediction.failure_probability >= 0.5
                      ? "text-[#EF4444]"
                      : "text-[#0F172A]"
                  }
                >
                  {(machine.prediction.failure_probability * 100).toFixed(1)}%
                </strong>
              </span>
              <span>
                RUL:{" "}
                <strong className="text-[#0F172A]">
                  {Math.round(machine.prediction.estimated_rul_minutes)}m
                </strong>
              </span>
              <span>{machine.telemetry.process_temp_k.toFixed(1)}K</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function OemOrderNode({ data }: NodeProps<Node<OrderNodeData>>) {
  const { task, isRerouted, rerouteDestination } = data;
  const [hovered, setHovered] = useState(false);
  const isPriority = task.priority === "TIER1_CRITICAL";

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`w-[348px] bg-white rounded-[20px] px-4 py-3 transition-all duration-200 select-none ${
        hovered ? "shadow-[0_20px_44px_rgba(15,23,42,0.16)]" : ""
      } ${
        isRerouted
          ? "border-2 border-[#06B6D4] shadow-[0_10px_28px_rgba(6,182,212,0.16)]"
          : "border border-slate-200/80 shadow-[0_6px_18px_rgba(15,23,42,0.04)]"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-[#06B6D4] !border-2 !border-white"
      />

      {/* Compact Always-Visible Row */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[17px] font-bold text-[#0F172A] tracking-tight truncate">
          {task.oem_customer}
        </h3>
        {isRerouted ? (
          <span className="font-mono text-[14px] text-[#065F46] font-bold bg-[#D1FAE5] px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
            → {rerouteDestination}
          </span>
        ) : (
          <span className="font-mono text-[14px] text-[#065F46] font-semibold bg-[#D1FAE5]/60 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
            {task.machine_id}
          </span>
        )}
      </div>

      {/* Hover-Expanded Details */}
      {hovered && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-mono text-[14px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${
                isPriority
                  ? "bg-[#0F172A] text-white"
                  : "bg-[#EFF3FF] text-[#475569]"
              }`}
            >
              {isPriority ? "Priority SLA" : task.order_id}
            </span>
            <span
              className={`font-mono text-[14px] font-semibold ${
                isRerouted ? "text-[#06B6D4]" : "text-[#475569]"
              }`}
            >
              Due {Math.floor(task.end_min / 60) + 12}:
              {String(task.end_min % 60).padStart(2, "0")}
            </span>
          </div>

          <p className="text-[15px] text-[#475569]">{task.part_number}</p>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 font-mono text-[14px]">
            {isRerouted ? (
              <>
                <span className="text-[#EF4444] font-medium line-through opacity-80 whitespace-nowrap">
                  ₹1.8L/hr penalty
                </span>
                <span className="text-[#065F46] font-bold bg-[#D1FAE5] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                  REROUTED TO {rerouteDestination}
                </span>
              </>
            ) : (
              <>
                <span className="text-[#475569]">Assigned: {task.machine_id}</span>
                <span className="text-[#065F46] font-semibold">On Schedule</span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CausalBezierEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<Edge<CausalEdgeData>>) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const variant = data?.variant ?? "nominal";

  if (variant === "reroute") {
    return (
      <>
        <BaseEdge
          id={`${id}-glow`}
          path={edgePath}
          style={{
            stroke: "#06B6D4",
            strokeWidth: 7,
            strokeOpacity: 0.2,
          }}
        />
        <BaseEdge
          id={id}
          path={edgePath}
          style={{
            stroke: "#06B6D4",
            strokeWidth: 3.5,
            strokeDasharray: "8 6",
            animation: "pulseGlow 1.6s linear infinite",
          }}
        />
      </>
    );
  }

  if (variant === "hazard") {
    return (
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: "#EF4444",
          strokeWidth: 2.5,
          strokeDasharray: "6 6",
          opacity: 0.8,
        }}
      />
    );
  }

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      style={{
        stroke: "#CBD5E1",
        strokeWidth: 2.5,
      }}
    />
  );
}

const nodeTypes = {
  cncMachine: CncMachineNode,
  oemOrder: OemOrderNode,
};

const edgeTypes = {
  causalBezier: CausalBezierEdge,
};

interface CausalTwinCanvasProps {
  machines: MachineState[];
  tasks: GanttTask[];
  driftActive: boolean;
  solverLatencyMs: number;
  reroutedOrders: string[];
  selectedMachineId: string;
  onSelectMachine: (machineId: string) => void;
  onToggleDrift: () => void;
  isSimulating: boolean;
  personaMode: PersonaMode;
  targetMachine: string;
  onTargetMachineChange: (machineId: string) => void;
  scenario: DriftScenario;
  onScenarioChange: (scenario: DriftScenario) => void;
}

function CausalTwinInner({
  machines,
  tasks,
  driftActive,
  solverLatencyMs,
  reroutedOrders,
  selectedMachineId,
  onSelectMachine,
  onToggleDrift,
  isSimulating,
  personaMode,
  targetMachine,
  onTargetMachineChange,
  scenario,
  onScenarioChange,
}: CausalTwinCanvasProps) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const [nodeLayout, setNodeLayout] = useState<
    Record<
      string,
      {
        position?: { x: number; y: number };
        measured?: { width?: number; height?: number };
      }
    >
  >({});

  const handleNodesChange: OnNodesChange<
    Node<CncNodeData> | Node<OrderNodeData>
  > = useCallback((changes) => {
    setNodeLayout((prev) => {
      let next: typeof prev | null = null;
      for (const ch of changes) {
        if (ch.type === "dimensions" && ch.dimensions) {
          next = next ?? { ...prev };
          next[ch.id] = {
            ...next[ch.id],
            measured: ch.dimensions,
          };
        } else if (ch.type === "position" && ch.position) {
          next = next ?? { ...prev };
          next[ch.id] = {
            ...next[ch.id],
            position: ch.position,
          };
        }
      }
      return next ?? prev;
    });
  }, []);

  const flaggedMachine = useMemo(
    () =>
      machines.find(
        (m) => m.status === "CRITICAL" || m.status === "DRIFT_WARNING"
      ),
    [machines]
  );
  const standbyMachine = useMemo(
    () => machines.find((m) => m.status === "STANDBY_ACTIVE"),
    [machines]
  );
  const hazardSourceId = flaggedMachine?.machine_id ?? targetMachine;

  const { nodes, edges } = useMemo(() => {
    const machineNodes: Node<CncNodeData>[] = machines.map((m, idx) => {
      const saved = nodeLayout[m.machine_id];
      return {
        id: m.machine_id,
        type: "cncMachine",
        position: saved?.position ?? { x: 30, y: 95 + idx * 105 },
        initialWidth: 348,
        initialHeight: 56,
        ...(saved?.measured ? { measured: saved.measured } : {}),
        data: {
          machine: m,
          personaMode,
          selected: m.machine_id === selectedMachineId,
          onSelect: onSelectMachine,
        },
        draggable: true,
      };
    });

    // Pick up to 3 distinct primary OEM orders, prioritizing rerouted orders so active reroutes are always visible
    const prioritizedTasks = driftActive
      ? [
          ...tasks.filter(
            (t) => reroutedOrders.includes(t.order_id) || t.status === "REROUTED"
          ),
          ...tasks.filter(
            (t) =>
              !reroutedOrders.includes(t.order_id) && t.status !== "REROUTED"
          ),
        ]
      : tasks;
    const displayTasks = prioritizedTasks.slice(0, 3);
    const orderNodes: Node<OrderNodeData>[] = displayTasks.map((t, idx) => {
      const nodeId = `order-${t.order_id}`;
      const saved = nodeLayout[nodeId];
      return {
        id: nodeId,
        type: "oemOrder",
        position: saved?.position ?? { x: 560, y: 110 + idx * 135 },
        initialWidth: 348,
        initialHeight: 56,
        ...(saved?.measured ? { measured: saved.measured } : {}),
        data: {
          task: t,
          isRerouted:
            driftActive &&
            (reroutedOrders.includes(t.order_id) || t.status === "REROUTED"),
          rerouteDestination: t.machine_id,
        },
        draggable: true,
      };
    });

    const causalEdges: Edge<CausalEdgeData>[] = [];
    displayTasks.forEach((t) => {
      const isRerouted =
        driftActive &&
        (reroutedOrders.includes(t.order_id) || t.status === "REROUTED");

      if (isRerouted) {
        // Dashed red hazard line from isolated machine
        causalEdges.push({
          id: `hazard-${hazardSourceId}-${t.order_id}`,
          source: hazardSourceId,
          target: `order-${t.order_id}`,
          type: "causalBezier",
          data: { variant: "hazard" },
        });
        // Luminous cyan reroute curve from destination standby cell
        causalEdges.push({
          id: `reroute-${t.machine_id}-${t.order_id}`,
          source: t.machine_id,
          target: `order-${t.order_id}`,
          type: "causalBezier",
          data: { variant: "reroute" },
        });
      } else {
        causalEdges.push({
          id: `nominal-${t.machine_id}-${t.order_id}`,
          source: t.machine_id,
          target: `order-${t.order_id}`,
          type: "causalBezier",
          data: { variant: "nominal" },
        });
      }
    });

    return {
      nodes: [...machineNodes, ...orderNodes],
      edges: causalEdges,
    };
  }, [
    machines,
    tasks,
    driftActive,
    reroutedOrders,
    personaMode,
    selectedMachineId,
    onSelectMachine,
    hazardSourceId,
    nodeLayout,
  ]);

  return (
    <div className="relative flex-1 flex flex-col min-h-0 bg-white rounded-[28px] border border-white shadow-[0_24px_50px_-12px_rgba(15,23,42,0.08),0_4px_16px_-2px_rgba(15,23,42,0.02)] overflow-hidden">
      <style>{`
        @keyframes pulseGlow {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -28; }
        }
        .react-flow__node:hover {
          z-index: 50 !important;
        }
      `}</style>

      {/* Canvas Header Meta */}
      <div className="relative z-10 px-7 pt-6 pb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100/80 bg-white/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[#EFF3FF] px-3.5 py-1.5 rounded-full border border-slate-200/70">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                driftActive ? "bg-[#F59E0B]" : "bg-[#10B981]"
              }`}
            />
            <span className="text-[15px] font-semibold text-[#0F172A]">
              Physical Fabric Topology
            </span>
          </div>
          <span className="font-mono text-[14px] text-[#475569]">
            Edge Ingest: <strong className="text-[#0F172A]">&lt;2ms</strong>
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="hidden xl:flex items-center gap-3 bg-[#EFF3FF]/70 px-3 py-1 rounded-full font-mono text-[14px] text-[#475569]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              Nominal
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
              Drift
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#06B6D4]" />
              Reroute
            </span>
          </div>
          <span
            className={`font-mono text-[14px] px-3.5 py-1 rounded-full font-semibold ${
              driftActive
                ? "bg-[#CFFAFE] text-[#155E75]"
                : "bg-[#D1FAE5] text-[#065F46]"
            }`}
          >
            {driftActive
              ? `${hazardSourceId} Isolated${
                  standbyMachine
                    ? ` • Rerouted to ${standbyMachine.machine_id}`
                    : " • Rerouted"
                }`
              : "All 4 Workcells Active"}
          </span>
        </div>
      </div>

      {/* React Flow Stage */}
      <div
        data-tour="canvas-graph"
        className="relative flex-1 w-full min-h-0 overscroll-contain"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
          fitViewOptions={{ padding: 0.16 }}
          minZoom={0.55}
          maxZoom={1.5}
          zoomOnScroll={true}
          preventScrolling={true}
          onlyRenderVisibleElements={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={24}
            size={1.2}
            color="#CBD5E1"
          />
        </ReactFlow>

        {/* Center Floating Badges when Drift is Active */}
        {driftActive && (
          <div className="absolute left-1/2 top-2 -translate-x-1/2 z-20 pointer-events-none flex items-center gap-2 flex-nowrap">
            <div className="bg-white/95 backdrop-blur-md border border-[#06B6D4]/50 px-3.5 py-1 rounded-full shadow-[0_8px_24px_rgba(6,182,212,0.18)] flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#06B6D4] animate-pulse shrink-0" />
              <span className="font-mono text-[14px] font-bold text-[#155E75] whitespace-nowrap">
                {Math.round(solverLatencyMs)}ms CP-SAT Reroute • ₹0 SLA
              </span>
            </div>

            <div className="bg-red-50/95 backdrop-blur-md border border-red-200 text-red-800 px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0" />
              <span className="font-mono text-[14px] font-bold uppercase tracking-wide whitespace-nowrap">
                Wear Intercepted
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Floating Bottom Dock */}
      <div className="relative z-30 pb-6 px-4 flex justify-center pointer-events-none">
        <div
          data-tour="drift-dock"
          className="pointer-events-auto bg-white/95 backdrop-blur-xl border border-slate-200/80 px-5 py-2.5 rounded-full shadow-[0_16px_36px_-6px_rgba(15,23,42,0.12)] flex flex-wrap items-center justify-center gap-4"
        >
          {/* Zoom Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => zoomOut({ duration: 200 })}
              className="w-9 h-9 rounded-full bg-[#EFF3FF] hover:bg-[#DFE9FC] flex items-center justify-center text-[#0F172A] transition-colors cursor-pointer"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => zoomIn({ duration: 200 })}
              className="w-9 h-9 rounded-full bg-[#EFF3FF] hover:bg-[#DFE9FC] flex items-center justify-center text-[#0F172A] transition-colors cursor-pointer"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => fitView({ padding: 0.16, duration: 250 })}
              className="px-3.5 py-1.5 rounded-full bg-[#EFF3FF] hover:bg-[#DFE9FC] text-[14px] font-semibold text-[#0F172A] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Recenter View"
            >
              <Maximize2 className="w-4 h-4" />
              <span>Recenter</span>
            </button>
          </div>

          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          {/* Scenario & Target Machine Selectors */}
          {!driftActive && (
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Target Machine"
                value={targetMachine}
                onChange={(e) => onTargetMachineChange(e.target.value)}
                className="bg-[#EFF3FF] text-[#0F172A] font-mono text-[14px] font-semibold px-2.5 py-1.5 rounded-full border border-slate-200/80 cursor-pointer focus:outline-none"
              >
                <option value="CNC-01">CNC-01</option>
                <option value="CNC-02">CNC-02</option>
                <option value="CNC-03">CNC-03</option>
                <option value="CNC-04">CNC-04</option>
              </select>
              <select
                aria-label="Failure Scenario"
                value={scenario}
                onChange={(e) =>
                  onScenarioChange(e.target.value as DriftScenario)
                }
                className="bg-[#EFF3FF] text-[#0F172A] font-mono text-[14px] font-semibold px-2.5 py-1.5 rounded-full border border-slate-200/80 cursor-pointer focus:outline-none"
              >
                <option value="OSF">Wear (OSF)</option>
                <option value="HDF">Thermal (HDF)</option>
                <option value="PWF">Torque (PWF)</option>
              </select>
            </div>
          )}

          {/* Primary Action Button */}
          <button
            type="button"
            disabled={isSimulating}
            onClick={onToggleDrift}
            className={`px-4 py-2 rounded-full font-semibold text-[14px] shadow-sm flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-60 whitespace-nowrap ${
              driftActive
                ? "bg-[#0F172A] hover:bg-slate-800 text-white"
                : "bg-[#F59E0B] hover:bg-amber-600 text-[#0F172A]"
            }`}
          >
            {driftActive ? (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>
                  {isSimulating
                    ? "Resetting Twin..."
                    : "Reset Telemetry Injection"}
                </span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>
                  {isSimulating
                    ? "Solving CP-SAT..."
                    : `Inject Drift (${targetMachine})`}
                </span>
              </>
            )}
          </button>

          <div className="h-5 w-px bg-slate-200 hidden md:block" />

          {/* Right Status Info */}
          <div className="font-mono text-[14px] text-[#475569] hidden md:flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span>
              CP-SAT Solver:{" "}
              <strong className="text-[#0F172A]">
                {Math.round(solverLatencyMs)}ms
              </strong>{" "}
              • Deterministic
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CausalTwinCanvas(props: CausalTwinCanvasProps) {
  return (
    <ReactFlowProvider>
      <CausalTwinInner {...props} />
    </ReactFlowProvider>
  );
}
