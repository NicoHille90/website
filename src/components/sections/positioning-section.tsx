import { Container } from "@/components/ui/container";
import { SectionTopline } from "@/components/ui/section-topline";

const positioningPoints = [
  "Keine theoretischen Folienprojekte, sondern klare Schritte im realen Betriebsalltag.",
  "Weniger Aktionismus und mehr Struktur in der Instandhaltung.",
  "Mehr Stabilität in technischen Abläufen und bessere Priorisierung.",
  "Praxisnah, direkt, umsetzbar.",
];

export function PositioningSection() {
  return (
    <section className="py-20 md:py-28">
      <Container>
        <div className="rounded-3xl border border-slate-800/60 bg-slate-900/70 px-7 py-12 text-slate-100 md:px-12 md:py-16">
          <SectionTopline
            kicker="Positionierung"
            title="Mehr Klarheit für eine Instandhaltung, die wirklich funktioniert."
            className="mb-10"
          />

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {positioningPoints.map((point) => (
              <p
                key={point}
                className="rounded-2xl border border-slate-700/70 bg-slate-900 p-6 text-base leading-relaxed text-slate-300"
              >
                {point}
              </p>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
