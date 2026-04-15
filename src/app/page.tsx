import { IndustrialBackdrop } from "@/components/decorative/industrial-backdrop";
import { MonitoringChartBackdrop } from "@/components/decorative/monitoring-chart-backdrop";
import { ContactSection } from "@/components/sections/contact-section";
import { DowntimeCostCalculatorSection } from "@/components/sections/downtime-cost-calculator-section";
import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { ImpactSection } from "@/components/sections/impact-section";
import { PositioningSection } from "@/components/sections/positioning-section";
import { ProblemSection } from "@/components/sections/problem-section";
import { CapabilitiesCatalogSection } from "@/components/sections/capabilities-catalog-section";
import { ServicesSection } from "@/components/sections/services-section";

export default function Home() {
  return (
    <div className="relative overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute top-6 left-1/2 h-80 w-[56rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/12 via-indigo-500/10 to-sky-400/8 blur-3xl" />
      <MonitoringChartBackdrop />
      <IndustrialBackdrop />
      <Header />
      <main className="relative z-10">
        <Hero />
        <ImpactSection />
        <ProblemSection />
        <DowntimeCostCalculatorSection />
        <ServicesSection />
        <CapabilitiesCatalogSection />
        <PositioningSection />
        <ContactSection />
      </main>
    </div>
  );
}
