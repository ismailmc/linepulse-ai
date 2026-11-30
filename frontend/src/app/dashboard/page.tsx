import type { Metadata } from "next";
import { ControlTowerClient } from "@/components/dashboard/ControlTowerClient";

export const metadata: Metadata = {
  title: "Control Tower — LinePulse AI Digital Twin",
  description:
    "Live Causal Digital Twin, Google OR-Tools CP-SAT schedule optimizer, SHAP root-cause inspector, and IATF 16949 8D compliance generator.",
};

export default function DashboardPage() {
  return <ControlTowerClient />;
}
