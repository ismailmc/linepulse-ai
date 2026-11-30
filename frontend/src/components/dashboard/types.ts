export type MachineStatus =
  | "NOMINAL"
  | "DRIFT_WARNING"
  | "CRITICAL"
  | "STANDBY_ACTIVE";

export type RiskLevel = "NOMINAL" | "ELEVATED" | "CRITICAL";

export type ViewMode = "graph" | "gantt" | "scada";
export type PersonaMode = "operator" | "engineer";
export type InspectorTab = "trace" | "shap" | "audit";
export type DriftScenario = "OSF" | "HDF" | "PWF";

export interface TelemetryReading {
  air_temp_k: number;
  process_temp_k: number;
  rotational_speed_rpm: number;
  torque_nm: number;
  tool_wear_min: number;
}

export interface ShapContribution {
  feature: string;
  value: number;
  shap_value: number;
  impact_direction: "increases_risk" | "decreases_risk";
}

export interface FailurePrediction {
  failure_probability: number;
  risk_level: RiskLevel;
  predicted_failure_mode: string;
  estimated_rul_minutes: number;
  shap_attributions: ShapContribution[];
}

export interface MachineState {
  machine_id: string;
  name: string;
  controller: string;
  status: MachineStatus;
  telemetry: TelemetryReading;
  prediction: FailurePrediction;
  active_orders: string[];
}

export interface GanttTask {
  order_id: string;
  oem_customer: string;
  part_number: string;
  machine_id: string;
  start_min: number;
  end_min: number;
  duration_min: number;
  priority: "TIER1_CRITICAL" | "STANDARD";
  status: "SCHEDULED" | "THREATENED" | "REROUTED" | "COMPLETED";
}

export interface ScheduleSnapshot {
  makespan_min: number;
  total_tardiness_min: number;
  on_time_delivery_pct: number;
  tasks: GanttTask[];
}

export interface TwinStateResponse {
  timestamp: string;
  plant_id: string;
  drift_active: boolean;
  flagged_machine: string | null;
  oee_pct: number;
  sla_compliance_pct: number;
  machines: MachineState[];
  schedule: ScheduleSnapshot;
}

export interface ReasoningStep {
  stage: "Watcher" | "Simulator" | "Planner";
  title: string;
  summary: string;
  metrics: Record<string, string | number>;
}

export interface BeforeAfterSchedule {
  before: ScheduleSnapshot;
  after: ScheduleSnapshot;
  rerouted_orders: string[];
  source_machine: string;
  destination_machine: string;
  solver_status: string;
  solver_latency_ms: number;
}

export interface DriftSimulationResponse {
  timestamp: string;
  drift_active: boolean;
  target_machine: string;
  machines: MachineState[];
  schedule_transition: BeforeAfterSchedule;
  reasoning_trace: ReasoningStep[];
  llm_provider: string;
}

export interface EightDSection {
  code: "D1" | "D2" | "D3" | "D4" | "D5" | "D6" | "D7" | "D8";
  title: string;
  content: string;
  evidence_tags: string[];
}

export interface EightDReportResponse {
  incident_id: string;
  standard: string;
  generated_at: string;
  machine_id: string;
  oem_impact_prevented: string;
  llm_provider: string;
  sections: EightDSection[];
}

export interface IncidentRecord {
  id: number;
  timestamp: string;
  target_machine: string;
  scenario: string;
  failure_probability: number;
  destination_machine: string;
  rerouted_orders: string[];
  solver_latency_ms: number;
}

export interface IncidentHistoryResponse {
  incidents: IncidentRecord[];
  reports_8d: EightDReportResponse[];
}

export interface PilotBookingResponse {
  booking_id: string;
  status: "CONFIRMED";
  created_at: string;
  plan_tier: string;
  billing_cycle: string;
  message: string;
}
