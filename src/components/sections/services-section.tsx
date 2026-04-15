import { Container } from "@/components/ui/container";
import { SectionTopline } from "@/components/ui/section-topline";

const services = [
  {
    title: "Analyse",
    text: "Wir betrachten Störungen, Prioritäten und Abläufe direkt im Betrieb und schaffen ein klares Bild der wirksamen Hebel.",
    result: "Transparenz über Ursachen statt Symptomarbeit.",
  },
  {
    title: "Struktur",
    text: "Aus den Erkenntnissen entsteht ein belastbarer Rahmen für Wartung, Verantwortung und technische Stabilität.",
    result: "Klare Rollen, Standards und planbare Routinen.",
  },
  {
    title: "Umsetzung",
    text: "Maßnahmen werden pragmatisch im Alltag verankert, damit Verbesserungen nicht geplant, sondern wirksam werden.",
    result: "Messbare Wirkung im Tagesgeschäft.",
  },
];

export function ServicesSection() {
  return (
    <section id="leistungen" className="py-20 md:py-28">
      <Container>
        <SectionTopline
          kicker="Leistungen"
          title="Drei Schritte. Klar im Ansatz. Wirksam im Betrieb."
          description="Der Ablauf ist bewusst schlank: verstehen, strukturieren, wirksam verankern. So bleibt die Umsetzung im Betrieb realistisch."
        />

        <div className="grid gap-5 lg:grid-cols-3">
          {services.map((service, index) => (
            <article
              key={service.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-800/70 bg-slate-900/50 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-700/70"
            >
              <div className="pointer-events-none absolute -top-14 -right-14 h-32 w-32 rounded-full bg-cyan-500/10 blur-2xl" />
              <div className="relative">
                <span className="mb-4 inline-flex items-center rounded-full border border-cyan-900/70 bg-cyan-950/40 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-300">
                  Schritt {index + 1}
                </span>
                <h3 className="mb-4 text-2xl font-semibold tracking-[-0.02em] text-slate-50">
                  {service.title}
                </h3>
                <p className="text-base leading-relaxed text-slate-300">{service.text}</p>
                <p className="mt-5 border-t border-slate-800 pt-4 text-sm font-medium text-slate-200">
                  Ergebnis: <span className="text-cyan-300">{service.result}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
