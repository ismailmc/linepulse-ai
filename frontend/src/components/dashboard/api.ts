import type {
  DriftScenario,
  DriftSimulationResponse,
  EightDReportResponse,
  IncidentHistoryResponse,
  PilotBookingResponse,
  TwinStateResponse,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`API ${res.status}: ${detail || res.statusText}`);
    }

    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchTwinState(): Promise<TwinStateResponse> {
  return fetchJson<TwinStateResponse>("/api/twin/state");
}

export async function simulateDrift(options?: {
  target_machine?: string;
  scenario?: DriftScenario;
  reset?: boolean;
  tool_wear_delta_min?: number;
  torque_delta_nm?: number;
  process_temp_delta_k?: number;
}): Promise<DriftSimulationResponse> {
  return fetchJson<DriftSimulationResponse>("/api/simulate/drift", {
    method: "POST",
    body: JSON.stringify({
      target_machine: options?.target_machine ?? "CNC-02",
      scenario: options?.scenario ?? "OSF",
      tool_wear_delta_min: options?.tool_wear_delta_min ?? 95.0,
      torque_delta_nm: options?.torque_delta_nm ?? 18.5,
      process_temp_delta_k: options?.process_temp_delta_k ?? 3.4,
      reset: options?.reset ?? false,
    }),
  });
}

export async function generateEightDReport(options?: {
  machine_id?: string;
  incident_id?: string;
  include_latest_simulation?: boolean;
}): Promise<EightDReportResponse> {
  return fetchJson<EightDReportResponse>("/api/compliance/8d-report", {
    method: "POST",
    body: JSON.stringify({
      machine_id: options?.machine_id ?? "CNC-02",
      incident_id: options?.incident_id ?? "8D-9214",
      include_latest_simulation: options?.include_latest_simulation ?? true,
    }),
  });
}

export async function fetchIncidentHistory(): Promise<IncidentHistoryResponse> {
  return fetchJson<IncidentHistoryResponse>("/api/incidents");
}

export async function bookPlantPilot(payload: {
  plant_name: string;
  contact_email: string;
  phone: string;
  spindle_count: number;
  plan_tier: "MSME Line Edition" | "Enterprise Cluster OS";
  billing_cycle: "annual" | "monthly";
}): Promise<PilotBookingResponse> {
  return fetchJson<PilotBookingResponse>("/api/pilot/book", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
