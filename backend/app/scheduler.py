"""Google OR-Tools CP-SAT Scheduler for real-time OEM order rerouting."""

from __future__ import annotations

import time
from dataclasses import dataclass

from ortools.sat.python import cp_model

from app.schemas import BeforeAfterSchedule, GanttTask, ScheduleSnapshot

MACHINES = ["CNC-01", "CNC-02", "CNC-03", "CNC-04"]


@dataclass(frozen=True)
class OrderSpec:
    order_id: str
    oem_customer: str
    part_number: str
    default_machine: str
    duration_min: int
    due_min: int
    priority: str  # "TIER1_CRITICAL" | "STANDARD"
    eligible_machines: tuple[str, ...]


DEFAULT_ORDERS: tuple[OrderSpec, ...] = (
    OrderSpec(
        order_id="ORD-401",
        oem_customer="Bosch Automotive",
        part_number="INJ-HOUSING-V8",
        default_machine="CNC-01",
        duration_min=45,
        due_min=90,
        priority="TIER1_CRITICAL",
        eligible_machines=("CNC-01", "CNC-04"),
    ),
    OrderSpec(
        order_id="ORD-402",
        oem_customer="Mahindra Powertrain",
        part_number="CRANK-FLANGE-M4",
        default_machine="CNC-02",
        duration_min=50,
        due_min=110,
        priority="TIER1_CRITICAL",
        eligible_machines=("CNC-02", "CNC-03"),
    ),
    OrderSpec(
        order_id="ORD-403",
        oem_customer="Bharat Forge",
        part_number="AXLE-HUB-T2",
        default_machine="CNC-03",
        duration_min=35,
        due_min=120,
        priority="STANDARD",
        eligible_machines=("CNC-03", "CNC-01"),
    ),
    OrderSpec(
        order_id="ORD-404",
        oem_customer="Cummins India",
        part_number="TURBO-MANIFOLD-X",
        default_machine="CNC-04",
        duration_min=55,
        due_min=130,
        priority="TIER1_CRITICAL",
        eligible_machines=("CNC-04", "CNC-01"),
    ),
    OrderSpec(
        order_id="ORD-405",
        oem_customer="Bosch Automotive",
        part_number="CAM-CARRIER-9G",
        default_machine="CNC-02",
        duration_min=40,
        due_min=145,
        priority="TIER1_CRITICAL",
        eligible_machines=("CNC-02", "CNC-03"),
    ),
)


class CPSATScheduler:
    """Builds baseline and OR-Tools CP-SAT rerouted schedules."""

    def __init__(self) -> None:
        self._horizon = 240
        self.current_schedule: ScheduleSnapshot = self.build_baseline_schedule()
        self.last_transition: BeforeAfterSchedule | None = None

    def build_baseline_schedule(self) -> ScheduleSnapshot:
        """Return nominal baseline schedule before drift."""
        machine_cursor = {m: 0 for m in MACHINES}
        tasks: list[GanttTask] = []
        total_tardiness = 0

        for order in DEFAULT_ORDERS:
            start = machine_cursor[order.default_machine]
            end = start + order.duration_min
            machine_cursor[order.default_machine] = end
            tardiness = max(0, end - order.due_min)
            total_tardiness += tardiness
            tasks.append(
                GanttTask(
                    order_id=order.order_id,
                    oem_customer=order.oem_customer,
                    part_number=order.part_number,
                    machine_id=order.default_machine,
                    start_min=start,
                    end_min=end,
                    duration_min=order.duration_min,
                    priority=order.priority,  # type: ignore[arg-type]
                    status="SCHEDULED",
                )
            )

        makespan = max(t.end_min for t in tasks)
        return ScheduleSnapshot(
            makespan_min=makespan,
            total_tardiness_min=total_tardiness,
            on_time_delivery_pct=100.0 if total_tardiness == 0 else 80.0,
            tasks=tasks,
        )

    def reset(self) -> ScheduleSnapshot:
        self.current_schedule = self.build_baseline_schedule()
        self.last_transition = None
        return self.current_schedule

    def reroute_on_drift(self, flagged_machine: str = "CNC-02") -> BeforeAfterSchedule:
        """Run Google OR-Tools CP-SAT to reroute threatened orders off flagged_machine in <150ms."""
        baseline = self.build_baseline_schedule()
        before_tasks: list[GanttTask] = []
        for task in baseline.tasks:
            t_copy = task.model_copy()
            if t_copy.machine_id == flagged_machine:
                t_copy.status = "THREATENED"
            before_tasks.append(t_copy)
        before_snapshot = ScheduleSnapshot(
            makespan_min=baseline.makespan_min,
            total_tardiness_min=baseline.total_tardiness_min,
            on_time_delivery_pct=baseline.on_time_delivery_pct,
            tasks=before_tasks,
        )

        t0 = time.perf_counter()

        model = cp_model.CpModel()
        horizon = self._horizon

        # Decision variables per order and eligible healthy machine
        start_vars: dict[tuple[str, str], cp_model.IntVar] = {}
        end_vars: dict[tuple[str, str], cp_model.IntVar] = {}
        presence_vars: dict[tuple[str, str], cp_model.IntVar] = {}
        machine_intervals: dict[str, list[cp_model.IntervalVar]] = {m: [] for m in MACHINES}

        order_end_vars: dict[str, cp_model.IntVar] = {}
        tardiness_vars: list[cp_model.IntVar] = []
        changeover_penalties: list[cp_model.IntVar] = []

        for order in DEFAULT_ORDERS:
            healthy_eligible = [m for m in order.eligible_machines if m != flagged_machine]
            if not healthy_eligible:
                healthy_eligible = [m for m in MACHINES if m != flagged_machine]

            pres_list: list[cp_model.IntVar] = []
            order_end = model.NewIntVar(0, horizon, f"end_{order.order_id}")
            order_end_vars[order.order_id] = order_end

            for m in healthy_eligible:
                pres = model.NewBoolVar(f"pres_{order.order_id}_{m}")
                s = model.NewIntVar(0, horizon - order.duration_min, f"s_{order.order_id}_{m}")
                e = model.NewIntVar(0, horizon, f"e_{order.order_id}_{m}")
                interval = model.NewOptionalIntervalVar(
                    s, order.duration_min, e, pres, f"iv_{order.order_id}_{m}"
                )
                start_vars[(order.order_id, m)] = s
                end_vars[(order.order_id, m)] = e
                presence_vars[(order.order_id, m)] = pres
                pres_list.append(pres)
                machine_intervals[m].append(interval)

                model.Add(order_end == e).OnlyEnforceIf(pres)

                # Penalize moving orders that were NOT on flagged_machine
                if m != order.default_machine and order.default_machine != flagged_machine:
                    pen = model.NewIntVar(0, 50, f"move_pen_{order.order_id}_{m}")
                    model.Add(pen == 50).OnlyEnforceIf(pres)
                    model.Add(pen == 0).OnlyEnforceIf(pres.Not())
                    changeover_penalties.append(pen)

            model.AddExactlyOne(pres_list)

            tard = model.NewIntVar(0, horizon, f"tard_{order.order_id}")
            model.AddMaxEquality(tard, [0, order_end - order.due_min])
            weight = 10 if order.priority == "TIER1_CRITICAL" else 3
            weighted_tard = model.NewIntVar(0, horizon * weight, f"wtard_{order.order_id}")
            model.Add(weighted_tard == tard * weight)
            tardiness_vars.append(weighted_tard)

        for m, intervals in machine_intervals.items():
            if intervals:
                model.AddNoOverlap(intervals)

        makespan = model.NewIntVar(0, horizon, "makespan")
        model.AddMaxEquality(makespan, list(order_end_vars.values()))

        model.Minimize(makespan + sum(tardiness_vars) + sum(changeover_penalties))

        solver = cp_model.CpSolver()
        solver.parameters.max_time_in_seconds = 0.12
        solver.parameters.num_search_workers = 4
        status = solver.Solve(model)
        latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        after_tasks: list[GanttTask] = []
        rerouted_orders: list[str] = []
        destination_machine: str | None = None
        total_tardiness = 0
        solved = status in (cp_model.OPTIMAL, cp_model.FEASIBLE)

        for order in DEFAULT_ORDERS:
            assigned_machine = order.default_machine
            start_min = 0
            end_min = order.duration_min
            if solved:
                for (oid, m), pres in presence_vars.items():
                    if oid == order.order_id and solver.Value(pres) == 1:
                        assigned_machine = m
                        start_min = int(solver.Value(start_vars[(oid, m)]))
                        end_min = int(solver.Value(end_vars[(oid, m)]))
                        break

            was_rerouted = assigned_machine != order.default_machine
            if was_rerouted:
                rerouted_orders.append(order.order_id)
                # Primary standby = the cell receiving work from the flagged machine
                if destination_machine is None or order.default_machine == flagged_machine:
                    destination_machine = assigned_machine

            total_tardiness += max(0, end_min - order.due_min)
            after_tasks.append(
                GanttTask(
                    order_id=order.order_id,
                    oem_customer=order.oem_customer,
                    part_number=order.part_number,
                    machine_id=assigned_machine,
                    start_min=start_min,
                    end_min=end_min,
                    duration_min=order.duration_min,
                    priority=order.priority,  # type: ignore[arg-type]
                    status="REROUTED" if was_rerouted else "SCHEDULED",
                )
            )

        after_makespan = max(t.end_min for t in after_tasks)
        on_time_count = sum(
            1
            for t, o in zip(after_tasks, DEFAULT_ORDERS)
            if t.end_min <= o.due_min
        )
        on_time_pct = round((on_time_count / len(DEFAULT_ORDERS)) * 100.0, 1)

        after_snapshot = ScheduleSnapshot(
            makespan_min=after_makespan,
            total_tardiness_min=total_tardiness,
            on_time_delivery_pct=on_time_pct,
            tasks=after_tasks,
        )

        self.current_schedule = after_snapshot
        transition = BeforeAfterSchedule(
            before=before_snapshot,
            after=after_snapshot,
            rerouted_orders=rerouted_orders,
            source_machine=flagged_machine,
            destination_machine=destination_machine or flagged_machine,
            solver_status=solver.StatusName(status),
            solver_latency_ms=latency_ms,
        )
        self.last_transition = transition
        return transition
