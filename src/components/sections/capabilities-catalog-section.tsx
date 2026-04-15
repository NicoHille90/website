import { Container } from "@/components/ui/container";
import { SectionTopline } from "@/components/ui/section-topline";

const consultingItems = [
  {
    title: "Instandhaltungsberatung und Planung",
    text: "Strategie, Abläufe und Organisation der Instandhaltung strukturieren und auf Ihre Produktion abstimmen.",
  },
  {
    title: "Coaching",
    text: "Begleitung von Teams und Führungskräften bei Methoden, Priorisierung und Alltagstauglichkeit.",
  },
  {
    title: "Wartungsplanung",
    text: "Aufbau und Pflege belastbarer Wartungs- und Inspektionspläne mit klaren Verantwortlichkeiten.",
  },
  {
    title: "Wartungsdatenanalyse",
    text: "Auswertung von Störungen, KPIs und Historien, um Hebel und Muster sichtbar zu machen.",
  },
];

const technologyItems = [
  {
    title: "SIMATIC",
    text: "Automatisierung und Steuerung im Siemens-Umfeld.",
  },
  {
    title: "Node-RED",
    text: "Vernetzung, MQTT und shopfloornahe Integrationen.",
  },
  {
    title: "C++",
    text: "Performance-kritische Software und nähe an Maschine und Steuerung.",
  },
  {
    title: "CNC-Technik",
    text: "Bearbeitung, Maschinen und produktionstechnischer Kontext.",
  },
];

export function CapabilitiesCatalogSection() {
  return (
    <section id="leistungsverzeichnis" className="py-20 md:py-28">
      <Container>
        <SectionTopline
          kicker="Leistungsverzeichnis"
          title="Beratung, Planung und technische Tiefe — aus einer Hand."
          description="Von organisatorischer Stabilität bis technischer Umsetzung: die Leistungsfelder greifen ineinander und sind auf den Betrieb ausgerichtet."
        />

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/50 p-8 md:p-10">
            <span className="mb-4 inline-flex rounded-full border border-cyan-900/60 bg-cyan-950/40 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-300">
              Kernfeld A
            </span>
            <h3 className="mb-6 text-lg font-semibold tracking-tight text-slate-100">
              Beratung und Planung
            </h3>
            <ul className="space-y-6">
              {consultingItems.map((item) => (
                <li
                  key={item.title}
                  className="border-t border-slate-800/90 pt-6 first:border-t-0 first:pt-0"
                >
                  <p className="font-medium text-slate-100">{item.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/50 p-8 md:p-10">
            <span className="mb-4 inline-flex rounded-full border border-indigo-900/60 bg-indigo-950/40 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-300">
              Kernfeld B
            </span>
            <h3 className="mb-6 text-lg font-semibold tracking-tight text-slate-100">
              Technologien und Werkzeuge
            </h3>
            <ul className="space-y-6">
              {technologyItems.map((item) => (
                <li
                  key={item.title}
                  className="border-t border-slate-800/90 pt-6 first:border-t-0 first:pt-0"
                >
                  <p className="font-medium text-slate-100">{item.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
