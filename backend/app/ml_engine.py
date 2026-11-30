"""UCI AI4I 2020 Milling Telemetry Simulator, LightGBM Failure Predictor, and SHAP Explainer."""

from __future__ import annotations

import time
import warnings

import numpy as np
import pandas as pd
import shap
from lightgbm import LGBMClassifier

from app.schemas import FailurePrediction, ShapContribution, TelemetryReading

FEATURE_COLUMNS = [
    "air_temp_k",
    "process_temp_k",
    "rotational_speed_rpm",
    "torque_nm",
    "tool_wear_min",
]

FEATURE_LABELS = {
    "air_temp_k": "Air Temp",
    "process_temp_k": "Process Temp",
    "rotational_speed_rpm": "Rotational Speed",
    "torque_nm": "Torque",
    "tool_wear_min": "Tool Wear",
}


def _generate_ai4i_dataset(n_samples: int = 2000, seed: int = 42) -> tuple[pd.DataFrame, np.ndarray]:
    """Generate synthetic UCI AI4I 2020 milling telemetry dataset with physical failure rules."""
    rng = np.random.default_rng(seed)

    air_temp = rng.normal(loc=300.0, scale=2.0, size=n_samples)
    process_temp = air_temp + 10.0 + rng.normal(loc=0.0, scale=1.0, size=n_samples)
    rotational_speed = rng.normal(loc=1538.0, scale=179.0, size=n_samples).clip(1168.0, 2886.0)
    torque = rng.normal(loc=40.0, scale=9.9, size=n_samples).clip(3.8, 76.6)
    tool_wear = rng.uniform(low=0.0, high=246.0, size=n_samples)

    # Inject high-wear / high-torque and thermal runaway stress samples so tree splits are sharp
    n_stress = int(n_samples * 0.14)
    tool_wear[:n_stress] = rng.uniform(180.0, 250.0, size=n_stress)
    torque[:n_stress] = rng.uniform(50.0, 75.0, size=n_stress)
    process_temp[:n_stress] = air_temp[:n_stress] + rng.uniform(11.5, 14.5, size=n_stress)

    n_thermal = int(n_samples * 0.10)
    t_slice = slice(n_stress, n_stress + n_thermal)
    process_temp[t_slice] = air_temp[t_slice] + rng.uniform(15.0, 22.0, size=n_thermal)
    rotational_speed[t_slice] = rng.uniform(1200.0, 1490.0, size=n_thermal)

    # UCI AI4I 2020 physical failure modes:
    # 1. Tool Wear Failure (TWF): tool wear >= 200 min
    twf = tool_wear >= 200.0
    # 2. Heat Dissipation / Thermal Runaway Failure (HDF)
    hdf = (((process_temp - air_temp) < 8.6) & (rotational_speed < 1380.0)) | (
        (process_temp - air_temp) > 14.5
    )
    # 3. Power Failure (PWF): power = torque * omega outside [3500, 9000] W
    power_w = torque * (rotational_speed * 2.0 * np.pi / 60.0)
    pwf = (power_w < 3500.0) | (power_w > 9000.0)
    # 4. Overstrain Failure (OSF): tool_wear * torque > 11000 min*Nm
    osf = (tool_wear * torque) > 11000.0

    y = (twf | hdf | pwf | osf).astype(int)

    df = pd.DataFrame(
        {
            "air_temp_k": air_temp,
            "process_temp_k": process_temp,
            "rotational_speed_rpm": rotational_speed,
            "torque_nm": torque,
            "tool_wear_min": tool_wear,
        }
    )
    return df, y


class MillingMLEngine:
    """Manages LightGBM failure prediction, SHAP attribution, and CNC-01..CNC-04 telemetry."""

    MACHINE_SPECS: dict[str, dict[str, str]] = {
        "CNC-01": {"name": "5-Axis Milling Cell 01", "controller": "Fanuc 31i-B5"},
        "CNC-02": {"name": "High-Torque Spindle 02", "controller": "Siemens SINUMERIK 840D"},
        "CNC-03": {"name": "Precision Cell 03 (Buffer)", "controller": "Haas UMC-750"},
        "CNC-04": {"name": "Heavy Roughing Cell 04", "controller": "Fanuc 31i-B5"},
    }

    def __init__(self) -> None:
        X, y = _generate_ai4i_dataset()
        self.model = LGBMClassifier(
            n_estimators=120,
            max_depth=5,
            learning_rate=0.08,
            random_state=42,
            verbose=-1,
        )
        self.model.fit(X, y)
        self.explainer = shap.TreeExplainer(self.model)
        self._rng = np.random.default_rng(2036)
        self.drift_active: bool = False
        self.flagged_machine: str | None = None
        self._baseline = self._build_nominal_telemetry()
        self._current = {k: v.model_copy() for k, v in self._baseline.items()}
        self._anchor = {k: v.model_copy() for k, v in self._baseline.items()}
        self._last_step = 0.0

    def _build_nominal_telemetry(self) -> dict[str, TelemetryReading]:
        return {
            "CNC-01": TelemetryReading(
                air_temp_k=299.4,
                process_temp_k=309.6,
                rotational_speed_rpm=1540.0,
                torque_nm=38.2,
                tool_wear_min=74.0,
            ),
            "CNC-02": TelemetryReading(
                air_temp_k=300.1,
                process_temp_k=310.3,
                rotational_speed_rpm=1485.0,
                torque_nm=41.8,
                tool_wear_min=112.0,
            ),
            "CNC-03": TelemetryReading(
                air_temp_k=298.9,
                process_temp_k=309.1,
                rotational_speed_rpm=1610.0,
                torque_nm=35.4,
                tool_wear_min=42.0,
            ),
            "CNC-04": TelemetryReading(
                air_temp_k=299.8,
                process_temp_k=309.9,
                rotational_speed_rpm=1510.0,
                torque_nm=39.6,
                tool_wear_min=88.0,
            ),
        }

    # Minimum seconds between telemetry steps, so many concurrent clients
    # (SSE streams + polling) cannot fast-forward the simulation.
    STEP_INTERVAL_S = 1.5
    # Mean-reversion strength towards the anchor reading (0..1 per step).
    REVERSION = 0.15

    def step_telemetry(self) -> None:
        """Apply bounded, mean-reverting sensor jitter around each machine's anchor reading.

        Nominal machines oscillate around their nominal baseline forever (no unbounded
        random walk), and the drifted machine oscillates around its drifted anchor while
        its tool wear creeps up slowly (capped), so a long-running deployment never
        degrades into false alarms.
        """
        now = time.monotonic()
        if now - self._last_step < self.STEP_INTERVAL_S:
            return
        self._last_step = now

        for machine_id, reading in self._current.items():
            anchor = self._anchor[machine_id]
            is_flagged = self.drift_active and machine_id == self.flagged_machine

            def revert(value: float, target: float, sigma: float) -> float:
                return value + self.REVERSION * (target - value) + float(self._rng.normal(0.0, sigma))

            reading.air_temp_k = round(revert(reading.air_temp_k, anchor.air_temp_k, 0.04), 2)
            reading.process_temp_k = round(
                revert(reading.process_temp_k, anchor.process_temp_k, 0.06), 2
            )
            reading.rotational_speed_rpm = round(
                max(1180.0, revert(reading.rotational_speed_rpm, anchor.rotational_speed_rpm, 3.5)), 1
            )
            reading.torque_nm = round(
                max(10.0, revert(reading.torque_nm, anchor.torque_nm, 0.25)), 2
            )
            if is_flagged:
                # Drifting tool keeps wearing slowly, capped at the physical limit
                reading.tool_wear_min = round(
                    min(anchor.tool_wear_min + 20.0, 248.0, reading.tool_wear_min + 0.2), 1
                )
            else:
                reading.tool_wear_min = round(
                    revert(reading.tool_wear_min, anchor.tool_wear_min, 0.05), 1
                )

    def inject_drift(
        self,
        target_machine: str = "CNC-02",
        tool_wear_delta_min: float = 95.0,
        torque_delta_nm: float = 18.5,
        process_temp_delta_k: float = 3.4,
    ) -> None:
        """Reset to nominal baseline and inject realistic AI4I 2020 drift on target_machine."""
        self.reset_drift()
        if target_machine not in self._current:
            raise ValueError(f"Unknown machine '{target_machine}'")
        base = self._current[target_machine]
        base.tool_wear_min = round(min(248.0, base.tool_wear_min + tool_wear_delta_min), 1)
        base.torque_nm = round(min(76.0, base.torque_nm + torque_delta_nm), 2)
        base.process_temp_k = round(base.process_temp_k + process_temp_delta_k, 2)
        base.rotational_speed_rpm = round(max(1210.0, base.rotational_speed_rpm - 145.0), 1)
        self._anchor[target_machine] = base.model_copy()
        self.drift_active = True
        self.flagged_machine = target_machine

    def reset_drift(self) -> None:
        self._current = {k: v.model_copy() for k, v in self._baseline.items()}
        self._anchor = {k: v.model_copy() for k, v in self._baseline.items()}
        self.drift_active = False
        self.flagged_machine = None

    def snapshot(self) -> dict:
        """Capture full simulation state (used for side-effect-free previews)."""
        return {
            "current": {k: v.model_copy() for k, v in self._current.items()},
            "anchor": {k: v.model_copy() for k, v in self._anchor.items()},
            "drift_active": self.drift_active,
            "flagged_machine": self.flagged_machine,
        }

    def restore(self, snap: dict) -> None:
        self._current = snap["current"]
        self._anchor = snap["anchor"]
        self.drift_active = snap["drift_active"]
        self.flagged_machine = snap["flagged_machine"]

    def get_reading(self, machine_id: str) -> TelemetryReading:
        return self._current[machine_id].model_copy()

    def predict_and_explain(self, reading: TelemetryReading) -> FailurePrediction:
        row = pd.DataFrame(
            [
                {
                    "air_temp_k": reading.air_temp_k,
                    "process_temp_k": reading.process_temp_k,
                    "rotational_speed_rpm": reading.rotational_speed_rpm,
                    "torque_nm": reading.torque_nm,
                    "tool_wear_min": reading.tool_wear_min,
                }
            ]
        )

        prob = float(self.model.predict_proba(row)[0][1])
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            raw_shap = self.explainer.shap_values(row)
        if isinstance(raw_shap, list):
            # Binary classifier returning [class_0_shap, class_1_shap]
            shap_vec = np.asarray(raw_shap[1])[0]
        else:
            shap_arr = np.asarray(raw_shap)
            shap_vec = shap_arr[0] if shap_arr.ndim == 2 else shap_arr[0, :, 1]

        attributions: list[ShapContribution] = []
        for idx, col in enumerate(FEATURE_COLUMNS):
            s_val = float(shap_vec[idx])
            attributions.append(
                ShapContribution(
                    feature=FEATURE_LABELS[col],
                    value=round(float(row.iloc[0, idx]), 2),
                    shap_value=round(s_val, 4),
                    impact_direction="increases_risk" if s_val >= 0 else "decreases_risk",
                )
            )
        attributions.sort(key=lambda x: abs(x.shap_value), reverse=True)

        if prob >= 0.70:
            risk_level = "CRITICAL"
        elif prob >= 0.30:
            risk_level = "ELEVATED"
        else:
            risk_level = "NOMINAL"

        # Identify dominant physical failure mode from AI4I 2020 rules
        overstrain = reading.tool_wear_min * reading.torque_nm
        power_w = reading.torque_nm * (reading.rotational_speed_rpm * 2.0 * np.pi / 60.0)
        if power_w > 9000.0 or power_w < 3500.0:
            mode = "PWF (Spindle Power Overload)"
        elif overstrain > 10500.0:
            mode = "OSF (Overstrain & Tool Wear)"
        elif reading.tool_wear_min >= 195.0:
            mode = "TWF (Tool Wear Drift)"
        elif (reading.process_temp_k - reading.air_temp_k) > 12.5:
            mode = "HDF (Thermal Spindle Drift)"
        else:
            mode = "Nominal Envelope"

        rul_minutes = round(max(12.0, (1.0 - prob) * 240.0), 1)
        if risk_level == "CRITICAL":
            rul_minutes = round(max(18.0, min(45.0, (1.0 - prob) * 120.0)), 1)

        return FailurePrediction(
            failure_probability=round(prob, 4),
            risk_level=risk_level,
            predicted_failure_mode=mode,
            estimated_rul_minutes=rul_minutes,
            shap_attributions=attributions,
        )
