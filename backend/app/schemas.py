"""Pydantic schemas for LinePulse AI Digital Twin, Drift Simulation, and IATF 8D Compliance."""

from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, Field


class TelemetryReading(BaseModel):
    air_temp_k: float = Field(..., description="Air temperature in Kelvin (UCI AI4I 2020)")
    process_temp_k: float = Field(..., description="Process temperature in Kelvin")
    rotational_speed_rpm: float = Field(..., description="Spindle rotational speed in RPM")
    torque_nm: float = Field(..., description="Spindle torque in Nm")
    tool_wear_min: float = Field(..., description="Cumulative tool wear in minutes")


class ShapContribution(BaseModel):
    feature: str
    value: float
    shap_value: float
    impact_direction: Literal["increases_risk", "decreases_risk"]


class FailurePrediction(BaseModel):
    failure_probability: float = Field(..., ge=0.0, le=1.0)
    risk_level: Literal["NOMINAL", "ELEVATED", "CRITICAL"]
    predicted_failure_mode: str
    estimated_rul_minutes: float
    shap_attributions: list[ShapContribution]


class MachineState(BaseModel):
    machine_id: str
    name: str
    controller: str
    status: Literal["NOMINAL", "DRIFT_WARNING", "CRITICAL", "STANDBY_ACTIVE"]
    telemetry: TelemetryReading
    prediction: FailurePrediction
    active_orders: list[str]


class GanttTask(BaseModel):
    order_id: str
    oem_customer: str
    part_number: str
    machine_id: str
    start_min: int
    end_min: int
    duration_min: int
    priority: Literal["TIER1_CRITICAL", "STANDARD"]
    status: Literal["SCHEDULED", "THREATENED", "REROUTED", "COMPLETED"]


class ScheduleSnapshot(BaseModel):
    makespan_min: int
    total_tardiness_min: int
    on_time_delivery_pct: float
    tasks: list[GanttTask]


class TwinStateResponse(BaseModel):
    timestamp: str
    plant_id: str
    drift_active: bool
    flagged_machine: str | None
    oee_pct: float
    sla_compliance_pct: float
    machines: list[MachineState]
    schedule: ScheduleSnapshot


MachineId = Literal["CNC-01", "CNC-02", "CNC-03", "CNC-04"]


class DriftInjectRequest(BaseModel):
    target_machine: MachineId = Field(default="CNC-02", description="Machine ID to inject drift on")
    scenario: Literal["OSF", "HDF", "PWF"] = Field(
        default="OSF",
        description="Failure scenario: OSF (Tool Wear/Overstrain), HDF (Thermal), PWF (Torque/Power)",
    )
    tool_wear_delta_min: float = Field(default=95.0, ge=0.0, le=250.0)
    torque_delta_nm: float = Field(default=18.5, ge=0.0, le=50.0)
    process_temp_delta_k: float = Field(default=3.4, ge=0.0, le=15.0)
    reset: bool = Field(default=False, description="If true, resets all machines to nominal baseline")


class ReasoningStep(BaseModel):
    stage: Literal["Watcher", "Simulator", "Planner"]
    title: str
    summary: str
    metrics: dict[str, str | float | int]


class BeforeAfterSchedule(BaseModel):
    before: ScheduleSnapshot
    after: ScheduleSnapshot
    rerouted_orders: list[str]
    source_machine: str
    destination_machine: str
    solver_status: str
    solver_latency_ms: float


class DriftSimulationResponse(BaseModel):
    timestamp: str
    drift_active: bool
    target_machine: str
    machines: list[MachineState]
    schedule_transition: BeforeAfterSchedule
    reasoning_trace: list[ReasoningStep]
    llm_provider: str


class EightDReportRequest(BaseModel):
    machine_id: MachineId = Field(default="CNC-02")
    incident_id: str = Field(default="8D-9214")
    include_latest_simulation: bool = Field(default=True)


class EightDSection(BaseModel):
    code: Literal["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"]
    title: str
    content: str
    evidence_tags: list[str]


class EightDReportResponse(BaseModel):
    incident_id: str
    standard: str
    generated_at: str
    machine_id: str
    oem_impact_prevented: str
    llm_provider: str
    sections: list[EightDSection]


class IncidentRecord(BaseModel):
    id: int
    timestamp: str
    target_machine: str
    scenario: str
    failure_probability: float
    destination_machine: str
    rerouted_orders: list[str]
    solver_latency_ms: float


class IncidentHistoryResponse(BaseModel):
    incidents: list[IncidentRecord]
    reports_8d: list[EightDReportResponse]


class PilotBookingRequest(BaseModel):
    plant_name: str = Field(..., min_length=2, max_length=120)
    contact_email: str = Field(..., min_length=4, max_length=120)
    phone: str = Field(default="+91-0000000000", max_length=40)
    spindle_count: int = Field(default=12, ge=1, le=500)
    plan_tier: Literal["MSME Line Edition", "Enterprise Cluster OS"] = Field(
        default="MSME Line Edition"
    )
    billing_cycle: Literal["annual", "monthly"] = Field(default="annual")


class PilotBookingResponse(BaseModel):
    booking_id: str
    status: Literal["CONFIRMED"]
    created_at: str
    plan_tier: str
    billing_cycle: str
    message: str
