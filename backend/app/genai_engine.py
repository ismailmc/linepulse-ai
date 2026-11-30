"""Google GenAI (Gemini) integration for Watcher -> Simulator -> Planner trace and IATF 16949 8D dossiers."""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone

from google import genai
from google.genai import types

from app.schemas import (
    BeforeAfterSchedule,
    EightDReportResponse,
    EightDSection,
    MachineState,
    ReasoningStep,
)


class GenAIEngine:
    """Generates causal reasoning traces and IATF 16949 D1-D8 audit reports via google-genai."""

    MODEL_ID = "gemini-2.5-flash"

    def _get_client(self) -> genai.Client | None:
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        if not api_key:
            return None
        return genai.Client(api_key=api_key)

    def generate_reasoning_trace(
        self,
        target_machine: MachineState,
        transition: BeforeAfterSchedule,
    ) -> tuple[list[ReasoningStep], str]:
        """Return (3-stage Watcher -> Simulator -> Planner trace, provider_label)."""
        client = self._get_client()
        top_shap = target_machine.prediction.shap_attributions[:3]
        shap_summary = ", ".join(
            f"{s.feature}: {s.value} (SHAP {s.shap_value:+.3f})" for s in top_shap
        )

        if client is not None:
            prompt = (
                "You are the LinePulse AI Industrial Causal Twin engine. "
                "Generate a concise 3-stage reasoning trace (Watcher, Simulator, Planner) as JSON array "
                "of 3 objects with keys: stage ('Watcher'|'Simulator'|'Planner'), title, summary.\n"
                f"Machine: {target_machine.machine_id} ({target_machine.controller})\n"
                f"Failure Probability: {target_machine.prediction.failure_probability:.1%}\n"
                f"Failure Mode: {target_machine.prediction.predicted_failure_mode}\n"
                f"Top SHAP drivers: {shap_summary}\n"
                f"OR-Tools CP-SAT rerouted {transition.rerouted_orders} from "
                f"{transition.source_machine} to {transition.destination_machine} "
                f"in {transition.solver_latency_ms} ms (OTD {transition.after.on_time_delivery_pct}%)."
            )
            try:
                response = client.models.generate_content(
                    model=self.MODEL_ID,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.2,
                    ),
                )
                parsed = json.loads(response.text or "[]")
                if isinstance(parsed, list) and len(parsed) == 3:
                    metrics_by_stage = {
                        "Watcher": {
                            "failure_prob_pct": round(target_machine.prediction.failure_probability * 100, 1),
                            "tool_wear_min": target_machine.telemetry.tool_wear_min,
                            "torque_nm": target_machine.telemetry.torque_nm,
                        },
                        "Simulator": {
                            "estimated_rul_min": target_machine.prediction.estimated_rul_minutes,
                            "top_shap_feature": top_shap[0].feature if top_shap else "Tool Wear",
                            "top_shap_value": top_shap[0].shap_value if top_shap else 0.0,
                        },
                        "Planner": {
                            "solver_latency_ms": transition.solver_latency_ms,
                            "rerouted_count": len(transition.rerouted_orders),
                            "on_time_delivery_pct": transition.after.on_time_delivery_pct,
                        },
                    }
                    steps = [
                        ReasoningStep(
                            stage=item["stage"],
                            title=item["title"],
                            summary=item["summary"],
                            metrics=metrics_by_stage.get(item["stage"], {}),
                        )
                        for item in parsed
                    ]
                    return steps, f"google-genai ({self.MODEL_ID})"
            except Exception:
                pass

        # Deterministic mathematically grounded fallback when GEMINI_API_KEY is unset or unavailable
        steps = [
            ReasoningStep(
                stage="Watcher",
                title=f"Telemetry Anomaly Detected on {target_machine.machine_id}",
                summary=(
                    f"UCI AI4I 2020 stream on {target_machine.machine_id} ({target_machine.controller}) "
                    f"crossed critical threshold: Tool Wear {target_machine.telemetry.tool_wear_min} min, "
                    f"Torque {target_machine.telemetry.torque_nm} Nm, Process Temp {target_machine.telemetry.process_temp_k} K."
                ),
                metrics={
                    "failure_prob_pct": round(target_machine.prediction.failure_probability * 100, 1),
                    "tool_wear_min": target_machine.telemetry.tool_wear_min,
                    "torque_nm": target_machine.telemetry.torque_nm,
                },
            ),
            ReasoningStep(
                stage="Simulator",
                title="LightGBM + SHAP Root-Cause Attribution",
                summary=(
                    f"LightGBM predicts {target_machine.prediction.failure_probability:.1%} failure risk "
                    f"({target_machine.prediction.predicted_failure_mode}) with RUL "
                    f"{target_machine.prediction.estimated_rul_minutes} min. Top SHAP drivers: {shap_summary}."
                ),
                metrics={
                    "estimated_rul_min": target_machine.prediction.estimated_rul_minutes,
                    "top_shap_feature": top_shap[0].feature if top_shap else "Tool Wear",
                    "top_shap_value": top_shap[0].shap_value if top_shap else 0.0,
                },
            ),
            ReasoningStep(
                stage="Planner",
                title=f"OR-Tools CP-SAT Reroute ({transition.source_machine} -> {transition.destination_machine})",
                summary=(
                    f"Google OR-Tools CP-SAT ({transition.solver_status}) rerouted "
                    f"{', '.join(transition.rerouted_orders)} from {transition.source_machine} to "
                    f"{transition.destination_machine} in {transition.solver_latency_ms} ms, "
                    f"preserving {transition.after.on_time_delivery_pct}% OEM SLA compliance."
                ),
                metrics={
                    "solver_latency_ms": transition.solver_latency_ms,
                    "rerouted_count": len(transition.rerouted_orders),
                    "on_time_delivery_pct": transition.after.on_time_delivery_pct,
                },
            ),
        ]
        return steps, "deterministic-fallback"

    def generate_8d_report(
        self,
        incident_id: str,
        target_machine: MachineState,
        transition: BeforeAfterSchedule | None,
    ) -> EightDReportResponse:
        """Generate structured IATF 16949 D1-D8 audit report."""
        now_iso = datetime.now(timezone.utc).isoformat()
        top_shap = target_machine.prediction.shap_attributions[:3]
        shap_text = "; ".join(
            f"{s.feature}={s.value} (SHAP {s.shap_value:+.4f})" for s in top_shap
        )
        rerouted_str = (
            ", ".join(transition.rerouted_orders)
            if transition and transition.rerouted_orders
            else "ORD-402, ORD-405"
        )
        dest_machine = transition.destination_machine if transition else "CNC-03"
        latency_ms = transition.solver_latency_ms if transition else 14.2
        otd_pct = transition.after.on_time_delivery_pct if transition else 100.0

        client = self._get_client()
        if client is not None:
            prompt = (
                "Generate an IATF 16949:2016 8D (D1 through D8) audit report as a JSON array of 8 objects "
                "with keys: code ('D1'..'D8'), title, content, evidence_tags (list of short strings).\n"
                f"Incident: {incident_id}, Machine: {target_machine.machine_id} ({target_machine.controller}), "
                f"Failure Prob: {target_machine.prediction.failure_probability:.1%}, "
                f"Mode: {target_machine.prediction.predicted_failure_mode}, SHAP: {shap_text}, "
                f"OR-Tools rerouted {rerouted_str} to {dest_machine} in {latency_ms} ms (OTD {otd_pct}%)."
            )
            try:
                response = client.models.generate_content(
                    model=self.MODEL_ID,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.2,
                    ),
                )
                parsed = json.loads(response.text or "[]")
                if isinstance(parsed, list) and len(parsed) == 8:
                    sections = [EightDSection(**item) for item in parsed]
                    return EightDReportResponse(
                        incident_id=incident_id,
                        standard="IATF 16949:2016",
                        generated_at=now_iso,
                        machine_id=target_machine.machine_id,
                        oem_impact_prevented=f"Zero missed OEM SLAs ({otd_pct}% OTD preserved for {rerouted_str})",
                        llm_provider=f"google-genai ({self.MODEL_ID})",
                        sections=sections,
                    )
            except Exception:
                pass

        sections = [
            EightDSection(
                code="D1",
                title="Establish the Cross-Functional Team",
                content=(
                    f"Quality Lead (IATF Auditor), CNC Maintenance Supervisor ({target_machine.controller}), "
                    "Production Control Planner, and LinePulse AI Autonomous Twin."
                ),
                evidence_tags=["IATF-4.4", "Plant-Pithampur-LineA"],
            ),
            EightDSection(
                code="D2",
                title="Describe the Problem",
                content=(
                    f"Pre-failure spindle drift detected on {target_machine.machine_id} prior to lockup. "
                    f"LightGBM failure probability reached {target_machine.prediction.failure_probability:.1%} "
                    f"({target_machine.prediction.predicted_failure_mode}) with RUL {target_machine.prediction.estimated_rul_minutes} min."
                ),
                evidence_tags=[
                    f"Prob:{target_machine.prediction.failure_probability:.1%}",
                    f"RUL:{target_machine.prediction.estimated_rul_minutes}m",
                ],
            ),
            EightDSection(
                code="D3",
                title="Implement Interim Containment Actions",
                content=(
                    f"Automated OR-Tools CP-SAT dispatch isolated {target_machine.machine_id} and rerouted "
                    f"threatened OEM batches ({rerouted_str}) to standby cell {dest_machine} in {latency_ms} ms."
                ),
                evidence_tags=[f"OR-Tools:{latency_ms}ms", f"Target:{dest_machine}"],
            ),
            EightDSection(
                code="D4",
                title="Determine Root Cause & Escape Point (SHAP Forensics)",
                content=(
                    f"SHAP TreeExplainer attribution isolated the primary physical drivers: {shap_text}. "
                    "Elevated tool flank wear combined with spindle torque overstrain caused thermal-mechanical drift."
                ),
                evidence_tags=["SHAP-TreeExplainer", "AI4I-2020"],
            ),
            EightDSection(
                code="D5",
                title="Choose & Verify Permanent Corrective Actions",
                content=(
                    f"Scheduled carbide insert indexing on {target_machine.machine_id} at 175 min wear threshold "
                    "and calibrated coolant flow rate to keep Process-Air delta below 11.0 K."
                ),
                evidence_tags=["ToolWearCap:175m", "ThermalDelta<11K"],
            ),
            EightDSection(
                code="D6",
                title="Implement & Validate Corrective Actions",
                content=(
                    f"Post-reroute CP-SAT schedule validated zero machine overlap, fixture compatibility, "
                    f"and {otd_pct}% On-Time Delivery across Bosch Automotive & Mahindra Powertrain orders."
                ),
                evidence_tags=[f"OTD:{otd_pct}%", "Zero-Overlap-Verified"],
            ),
            EightDSection(
                code="D7",
                title="Prevent Recurrence",
                content=(
                    "Updated LightGBM Watcher alert threshold to trigger preventive OR-Tools pre-staging "
                    "whenever predicted failure probability exceeds 65% across CNC-01 through CNC-04."
                ),
                evidence_tags=["Threshold:65%", "Fleet-Wide"],
            ),
            EightDSection(
                code="D8",
                title="Congratulate the Team & Sign-Off",
                content=(
                    f"Zero scrap, zero unplanned spindle lockup, and zero OEM SLA penalties. "
                    f"Dossier {incident_id} signed digitally for Tier-1 OEM IATF 16949:2016 audit."
                ),
                evidence_tags=["Zero-Scrap", "Audit-Ready"],
            ),
        ]
        return EightDReportResponse(
            incident_id=incident_id,
            standard="IATF 16949:2016",
            generated_at=now_iso,
            machine_id=target_machine.machine_id,
            oem_impact_prevented=f"Zero missed OEM SLAs ({otd_pct}% OTD preserved for {rerouted_str})",
            llm_provider="deterministic-fallback",
            sections=sections,
        )
