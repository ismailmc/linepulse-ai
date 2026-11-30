"use client";

import { Activity, AlertCircle, Gauge, Thermometer } from "lucide-react";
import type { MachineState, PersonaMode } from "./types";

interface ScadaStreamViewProps {
  machines: MachineState[];
  selectedMachineId: string;
  onSelectMachine: (machineId: string) => void;
  personaMode: PersonaMode;
  timestamp: string;
}

export function ScadaStreamView({
  machines,
  selectedMachineId,
  onSelectMachine,
  personaMode,
  timestamp,
}: ScadaStreamViewProps) {
  return (
    <div className="flex-1 bg-white rounded-[28px] border border-white shadow-[0_24px_50px_-12px_rgba(15,23,42,0.08),0_4px_16px_-2px_rgba(15,23,42,0.02)] p-6 lg:p-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
              UCI AI4I 2020 Live SCADA Telemetry Stream
            </h2>
            <span className="font-mono text-[14px] font-semibold bg-[#D1FAE5] text-[#065F46] px-3 py-0.5 rounded-full">
              2.5s Edge Poll
            </span>
          </div>
          <p className="text-[17px] text-[#475569] mt-1">
            {personaMode === "engineer"
              ? "Full LightGBM failure probability, RUL, and Kelvin thermal deltas across CNC-01 to CNC-04."
              : "Shop-floor health summary for CNC-01 through CNC-04."}
          </p>
        </div>

        <span className="font-mono text-[14px] text-[#475569] bg-[#EFF3FF] px-3.5 py-1.5 rounded-full">
          Last Frame:{" "}
          <strong className="text-[#0F172A]">
            {timestamp ? new Date(timestamp).toLocaleTimeString() : "LIVE"}
          </strong>
        </span>
      </div>

      {/* Telemetry Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {machines.map((m) => {
          const isCritical =
            m.status === "CRITICAL" || m.status === "DRIFT_WARNING";
          const isStandby = m.status === "STANDBY_ACTIVE";
          const isSelected = m.machine_id === selectedMachineId;

          const statusBadge = isCritical
            ? "bg-red-100 text-red-800"
            : isStandby
            ? "bg-[#CFFAFE] text-[#155E75]"
            : "bg-[#D1FAE5] text-[#065F46]";

          return (
            <div
              key={m.machine_id}
              onClick={() => onSelectMachine(m.machine_id)}
              className={`rounded-[20px] p-5 border transition-all cursor-pointer ${
                isCritical
                  ? "bg-red-50/40 border-[#EF4444]"
                  : isSelected
                  ? "bg-[#EFF3FF]/60 border-[#0F172A]"
                  : "bg-[#EFF3FF]/40 border-slate-200/80 hover:border-[#06B6D4]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-[18px] font-bold text-[#0F172A]">
                    {m.machine_id} — {m.name}
                  </h3>
                  <p className="font-mono text-[14px] text-[#475569]">
                    {m.controller}
                  </p>
                </div>
                <span
                  className={`font-mono text-[14px] font-bold px-3 py-1 rounded-full ${statusBadge}`}
                >
                  {m.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono text-[14px]">
                <div className="bg-white rounded-[14px] p-3 border border-slate-100">
                  <div className="flex items-center gap-1.5 text-[#475569] mb-1">
                    <Gauge className="w-4 h-4 text-[#06B6D4]" />
                    <span>Speed</span>
                  </div>
                  <div className="text-[17px] font-bold text-[#0F172A]">
                    {Math.round(m.telemetry.rotational_speed_rpm).toLocaleString()}{" "}
                    RPM
                  </div>
                </div>

                <div className="bg-white rounded-[14px] p-3 border border-slate-100">
                  <div className="flex items-center gap-1.5 text-[#475569] mb-1">
                    <Activity className="w-4 h-4 text-[#F59E0B]" />
                    <span>Torque</span>
                  </div>
                  <div
                    className={`text-[17px] font-bold ${
                      isCritical ? "text-[#EF4444]" : "text-[#0F172A]"
                    }`}
                  >
                    {m.telemetry.torque_nm.toFixed(1)} Nm
                  </div>
                </div>

                <div className="bg-white rounded-[14px] p-3 border border-slate-100">
                  <div className="flex items-center gap-1.5 text-[#475569] mb-1">
                    <Thermometer className="w-4 h-4 text-[#10B981]" />
                    <span>Process Temp</span>
                  </div>
                  <div className="text-[17px] font-bold text-[#0F172A]">
                    {m.telemetry.process_temp_k.toFixed(1)} K
                  </div>
                </div>

                <div className="bg-white rounded-[14px] p-3 border border-slate-100">
                  <div className="flex items-center justify-between text-[#475569] mb-1">
                    <div className="flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-[#EF4444]" />
                      <span>Tool Wear</span>
                    </div>
                    <span className="font-mono text-[14px] font-semibold text-[#64748B]">
                      {Math.min(100, Math.round((m.telemetry.tool_wear_min / 240) * 100))}%
                    </span>
                  </div>
                  <div
                    className={`text-[17px] font-bold ${
                      isCritical ? "text-[#EF4444]" : "text-[#0F172A]"
                    }`}
                  >
                    {m.telemetry.tool_wear_min.toFixed(0)} min
                  </div>
                  <div className="w-full h-2 bg-[#EFF3FF] rounded-full overflow-hidden mt-2">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCritical
                          ? "bg-[#EF4444]"
                          : isStandby
                          ? "bg-[#06B6D4]"
                          : "bg-[#10B981]"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.round((m.telemetry.tool_wear_min / 240) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Harmonic Vibration & Load Sparkline */}
              <div className="mt-3 bg-white rounded-[14px] p-3 border border-slate-100 flex items-center justify-between gap-3">
                <div className="flex flex-col">
                  <span className="font-mono text-[14px] text-[#475569]">
                    Spindle Envelope
                  </span>
                  <span
                    className={`font-mono text-[14px] font-bold ${
                      isCritical ? "text-[#EF4444]" : "text-[#065F46]"
                    }`}
                  >
                    {isCritical ? "Harmonic Chatter Spike" : "Nominal Harmonic Band"}
                  </span>
                </div>
                <svg
                  viewBox="0 0 120 32"
                  className="w-28 h-8 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d={
                      isCritical
                        ? "M2,18 L14,14 L24,22 L34,6 L44,28 L56,4 L68,26 L80,8 L92,29 L104,5 L118,22"
                        : "M2,16 L16,14 L30,17 L44,15 L58,16 L72,14 L86,17 L100,15 L118,16"
                    }
                    fill="none"
                    stroke={isCritical ? "#EF4444" : isStandby ? "#06B6D4" : "#10B981"}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {personaMode === "engineer" && (
                <div className="mt-4 pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 font-mono text-[14px]">
                  <span className="text-[#475569]">
                    LightGBM P(Fail):{" "}
                    <strong
                      className={
                        m.prediction.failure_probability >= 0.5
                          ? "text-[#EF4444]"
                          : "text-[#065F46]"
                      }
                    >
                      {(m.prediction.failure_probability * 100).toFixed(1)}%
                    </strong>
                  </span>
                  <span className="text-[#475569]">
                    Est. RUL:{" "}
                    <strong className="text-[#0F172A]">
                      {Math.round(m.prediction.estimated_rul_minutes)} min
                    </strong>
                  </span>
                  <span className="text-[#475569]">
                    Air: <strong>{m.telemetry.air_temp_k.toFixed(1)} K</strong>
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
