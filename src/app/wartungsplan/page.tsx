import type { Metadata } from "next";
import { MaintenancePlanGenerator } from "@/components/wartungsplan/maintenance-plan-generator";

export const metadata: Metadata = {
  title: "Quartals-Wartungsplan | Nico Hille",
  description:
    "Quartalsbogen für eine Maschine: Stammdaten, Wartungszeilen, Erledigt oder Messwert — PDF und QR.",
};

export default function WartungsplanPage() {
  return <MaintenancePlanGenerator />;
}
