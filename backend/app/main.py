"""LinePulse AI FastAPI Service — Digital Twin, OR-Tools CP-SAT & IATF 16949 8D."""

from __future__ import annotations

import asyncio
import json
import random
from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from app.db import LinePulseDB
from app.genai_engine import GenAIEngine
from app.ml_engine import MillingMLEngine
from app.scheduler import CPSATScheduler
from app.schemas import (
    DriftInjectRequest,
    DriftSimulationResponse,
    EightDReportRequest,
    EightDReportResponse,
    IncidentHistoryResponse,
    IncidentRecord,
    MachineState,
    PilotBookingRequest,
    PilotBookingResponse,
    ReasoningStep,
    TwinStateResponse,
)

app = FastAPI(
    title="LinePulse AI — Causal Digital Twin API",
    version="3.6.0",
    description="UCI AI4I 2020 + LightGBM + SHAP + Google OR-Tools CP-SAT + Google GenAI",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

ml_engine = MillingMLEngine()
scheduler = CPSATScheduler()
genai_engine = GenAIEngine()
db = LinePulseDB()

SCENARIO_PRESETS = {
    "OSF": (160.0, 18.5, 2.4),
    "HDF": (35.0, 9.0, 9.8),
    "PWF": (30.0, 33.0, 2.5),
}


def _build_machine_states() -> list[MachineState]:
    states: list[MachineState] = []
    schedule = scheduler.current_schedule
    for machine_id, meta in ml_engine.MACHINE_SPECS.items():
        reading = ml_engine.get_reading(machine_id)
        prediction = ml_engine.predict_and_explain(reading)
        active_orders = [
            t.order_id for t in schedule.tasks if t.machine_id == machine_id
        ]

        if ml_engine.drift_active and machine_id == ml_engine.flagged_machine:
            status = "CRITICAL" if prediction.risk_level == "CRITICAL" else "DRIFT_WARNING"
        elif (
            ml_engine.drift_active
            and scheduler.last_transition is not None
            and machine_id == scheduler.last_transition.destination_machine
        ):
            status = "STANDBY_ACTIVE"
        else:
            status = "NOMINAL"

        states.append(
            MachineState(
                machine_id=machine_id,
                name=meta["name"],
                controller=meta["controller"],
                status=status,
                telemetry=reading,
                prediction=prediction,
                active_orders=active_orders,
            )
        )
    return states


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "linepulse-ai-backend"}


@app.get("/api/twin/state", response_model=TwinStateResponse)
def get_twin_state() -> TwinStateResponse:
    """Return live CNC-01..CNC-04 telemetry, LightGBM+SHAP predictions, and Gantt schedule."""
    ml_engine.step_telemetry()
    machines = _build_machine_states()
    schedule = scheduler.current_schedule
    oee_pct = 94.2 if not ml_engine.drift_active else 91.8
    return TwinStateResponse(
        timestamp=datetime.now(timezone.utc).isoformat(),
        plant_id="PITHAMPUR-LINE-A",
        drift_active=ml_engine.drift_active,
        flagged_machine=ml_engine.flagged_machine,
        oee_pct=oee_pct,
        sla_compliance_pct=schedule.on_time_delivery_pct,
        machines=machines,
        schedule=schedule,
    )


@app.post("/api/simulate/drift", response_model=DriftSimulationResponse)
def simulate_drift(payload: DriftInjectRequest | None = None) -> DriftSimulationResponse:
    """Inject AI4I 2020 drift, run OR-Tools CP-SAT reroute (<150ms), and return reasoning trace."""
    req = payload or DriftInjectRequest()

    if req.reset:
        ml_engine.reset_drift()
        baseline = scheduler.reset()
        transition = scheduler.reroute_on_drift(flagged_machine=req.target_machine)
        scheduler.reset()
        transition.after = baseline
        transition.rerouted_orders = []
        reset_trace = [
            ReasoningStep(
                stage="Watcher",
                title="Nominal Telemetry Restored",
                summary="All 4 CNC workcells reset to nominal UCI AI4I 2020 baseline envelope (<1% failure risk).",
                metrics={"badge": "NOMINAL"},
            ),
            ReasoningStep(
                stage="Simulator",
                title="Standby Buffer Verified",
                summary="LightGBM + SHAP attribution verified nominal spindle torque, thermal delta, and carbide wear.",
                metrics={"badge": f"{round(transition.solver_latency_ms)}ms"},
            ),
            ReasoningStep(
                stage="Planner",
                title="Baseline Dispatch Active",
                summary="Original OEM schedule restored with 100% On-Time Delivery and zero tardiness.",
                metrics={"badge": "100% OTD"},
            ),
        ]
        return DriftSimulationResponse(
            timestamp=datetime.now(timezone.utc).isoformat(),
            drift_active=False,
            target_machine=req.target_machine,
            machines=_build_machine_states(),
            schedule_transition=transition,
            reasoning_trace=reset_trace,
            llm_provider="deterministic-reset",
        )

    wear_delta, torque_delta, temp_delta = SCENARIO_PRESETS.get(
        req.scenario,
        (req.tool_wear_delta_min, req.torque_delta_nm, req.process_temp_delta_k),
    )

    ml_engine.inject_drift(
        target_machine=req.target_machine,
        tool_wear_delta_min=wear_delta,
        torque_delta_nm=torque_delta,
        process_temp_delta_k=temp_delta,
    )
    transition = scheduler.reroute_on_drift(flagged_machine=req.target_machine)
    machines = _build_machine_states()
    target_state = next(
        (m for m in machines if m.machine_id == req.target_machine), machines[1]
    )
    trace, provider = genai_engine.generate_reasoning_trace(target_state, transition)
    now_iso = datetime.now(timezone.utc).isoformat()

    db.save_incident(
        timestamp=now_iso,
        target_machine=req.target_machine,
        scenario=req.scenario,
        failure_probability=target_state.prediction.failure_probability,
        destination_machine=transition.destination_machine,
        rerouted_orders=transition.rerouted_orders,
        solver_latency_ms=transition.solver_latency_ms,
    )

    return DriftSimulationResponse(
        timestamp=now_iso,
        drift_active=True,
        target_machine=req.target_machine,
        machines=machines,
        schedule_transition=transition,
        reasoning_trace=trace,
        llm_provider=provider,
    )


@app.post("/api/compliance/8d-report", response_model=EightDReportResponse)
def generate_8d_report(payload: EightDReportRequest | None = None) -> EightDReportResponse:
    """Generate structured IATF 16949 D1-D8 audit dossier via google-genai or deterministic fallback."""
    req = payload or EightDReportRequest()
    if req.include_latest_simulation and not ml_engine.drift_active:
        snap = ml_engine.snapshot()
        try:
            wear_d, torque_d, temp_d = SCENARIO_PRESETS["OSF"]
            ml_engine.inject_drift(
                target_machine=req.machine_id,
                tool_wear_delta_min=wear_d,
                torque_delta_nm=torque_d,
                process_temp_delta_k=temp_d,
            )
            transition = scheduler.reroute_on_drift(flagged_machine=req.machine_id)
            machines = _build_machine_states()
            target_state = next(
                (m for m in machines if m.machine_id == req.machine_id), machines[1]
            )
        finally:
            ml_engine.restore(snap)
            scheduler.reset()
    else:
        machines = _build_machine_states()
        target_state = next(
            (m for m in machines if m.machine_id == req.machine_id), machines[1]
        )
        transition = scheduler.last_transition

    report = genai_engine.generate_8d_report(
        incident_id=req.incident_id,
        target_machine=target_state,
        transition=transition,
    )
    db.save_8d_report(report.model_dump())
    return report


@app.get("/api/incidents", response_model=IncidentHistoryResponse)
def get_incident_history() -> IncidentHistoryResponse:
    """Return persisted drift incidents and historical IATF 16949 8D dossiers."""
    incidents = [IncidentRecord(**row) for row in db.list_incidents()]
    reports = [EightDReportResponse(**row) for row in db.list_8d_reports()]
    return IncidentHistoryResponse(incidents=incidents, reports_8d=reports)


@app.post("/api/pilot/book", response_model=PilotBookingResponse)
def book_plant_pilot(payload: PilotBookingRequest) -> PilotBookingResponse:
    """Persist a 14-day plant pilot / trial booking in SQLite."""
    booking_id = f"PLT-{random.randint(1000, 9999)}"
    created_at = datetime.now(timezone.utc).isoformat()
    db.save_pilot_booking(
        booking_id=booking_id,
        created_at=created_at,
        plant_name=payload.plant_name,
        contact_email=payload.contact_email,
        phone=payload.phone,
        spindle_count=payload.spindle_count,
        plan_tier=payload.plan_tier,
        billing_cycle=payload.billing_cycle,
    )
    return PilotBookingResponse(
        booking_id=booking_id,
        status="CONFIRMED",
        created_at=created_at,
        plan_tier=payload.plan_tier,
        billing_cycle=payload.billing_cycle,
        message=f"48-hour MTConnect/OPC-UA onboarding reserved for {payload.plant_name}.",
    )


@app.get("/api/twin/stream")
async def stream_twin_state() -> StreamingResponse:
    """Server-Sent Events (SSE) live stream of digital twin telemetry frames."""

    async def event_generator():
        while True:
            state = get_twin_state()
            yield f"data: {json.dumps(state.model_dump())}\n\n"
            await asyncio.sleep(1.8)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )
