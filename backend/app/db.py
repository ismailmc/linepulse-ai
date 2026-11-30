"""SQLite persistence layer for LinePulse AI incidents, 8D reports, and pilot bookings."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

DB_PATH = Path(__file__).resolve().parent.parent / "linepulse.db"


class LinePulseDB:
    def __init__(self, db_path: Path = DB_PATH) -> None:
        self.db_path = db_path
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS incidents (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    target_machine TEXT NOT NULL,
                    scenario TEXT NOT NULL,
                    failure_probability REAL NOT NULL,
                    destination_machine TEXT NOT NULL,
                    rerouted_orders_json TEXT NOT NULL,
                    solver_latency_ms REAL NOT NULL
                );

                CREATE TABLE IF NOT EXISTS reports_8d (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    incident_id TEXT NOT NULL,
                    generated_at TEXT NOT NULL,
                    machine_id TEXT NOT NULL,
                    oem_impact_prevented TEXT NOT NULL,
                    llm_provider TEXT NOT NULL,
                    report_json TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS pilot_bookings (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    booking_id TEXT NOT NULL UNIQUE,
                    created_at TEXT NOT NULL,
                    plant_name TEXT NOT NULL,
                    contact_email TEXT NOT NULL,
                    phone TEXT NOT NULL,
                    spindle_count INTEGER NOT NULL,
                    plan_tier TEXT NOT NULL,
                    billing_cycle TEXT NOT NULL
                );
                """
            )

    def save_incident(
        self,
        *,
        timestamp: str,
        target_machine: str,
        scenario: str,
        failure_probability: float,
        destination_machine: str,
        rerouted_orders: list[str],
        solver_latency_ms: float,
    ) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO incidents (
                    timestamp, target_machine, scenario, failure_probability,
                    destination_machine, rerouted_orders_json, solver_latency_ms
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    timestamp,
                    target_machine,
                    scenario,
                    failure_probability,
                    destination_machine,
                    json.dumps(rerouted_orders),
                    solver_latency_ms,
                ),
            )

    def save_8d_report(self, report_dict: dict[str, Any]) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO reports_8d (
                    incident_id, generated_at, machine_id,
                    oem_impact_prevented, llm_provider, report_json
                ) VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    report_dict["incident_id"],
                    report_dict["generated_at"],
                    report_dict["machine_id"],
                    report_dict["oem_impact_prevented"],
                    report_dict["llm_provider"],
                    json.dumps(report_dict),
                ),
            )

    def list_incidents(self, limit: int = 12) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                """
                SELECT id, timestamp, target_machine, scenario, failure_probability,
                       destination_machine, rerouted_orders_json, solver_latency_ms
                FROM incidents
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
            return [
                {
                    "id": r["id"],
                    "timestamp": r["timestamp"],
                    "target_machine": r["target_machine"],
                    "scenario": r["scenario"],
                    "failure_probability": r["failure_probability"],
                    "destination_machine": r["destination_machine"],
                    "rerouted_orders": json.loads(r["rerouted_orders_json"]),
                    "solver_latency_ms": r["solver_latency_ms"],
                }
                for r in rows
            ]

    def list_8d_reports(self, limit: int = 10) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                """
                SELECT report_json FROM reports_8d
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
            return [json.loads(r["report_json"]) for r in rows]

    def save_pilot_booking(
        self,
        *,
        booking_id: str,
        created_at: str,
        plant_name: str,
        contact_email: str,
        phone: str,
        spindle_count: int,
        plan_tier: str,
        billing_cycle: str,
    ) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO pilot_bookings (
                    booking_id, created_at, plant_name, contact_email,
                    phone, spindle_count, plan_tier, billing_cycle
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    booking_id,
                    created_at,
                    plant_name,
                    contact_email,
                    phone,
                    spindle_count,
                    plan_tier,
                    billing_cycle,
                ),
            )
