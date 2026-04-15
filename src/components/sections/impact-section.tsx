import { Container } from "@/components/ui/container";

const highlights = [
  { value: "24/7", label: "Betriebsrealität im Blick" },
  { value: "3", label: "klare Schritte: Analyse, Struktur, Umsetzung" },
  { value: "< 90", label: "Tage bis zu sichtbar stabileren Abläufen" },
];

export function ImpactSection() {
  return (
    <section className="py-10 md:py-14">
      <Container>
        <div className="relative overflow-hidden rounded-3xl border border-slate-800/70 bg-slate-900/50 p-6 shadow-xl shadow-black/25 md:p-9">
          <div className="pointer-events-none absolute -top-24 -right-20 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-indigo-500/12 blur-3xl" />

          <div className="relative grid gap-5 md:grid-cols-3">
            {highlights.map((item) => (
              <article
                key={item.label}
                className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-5 transition-transform duration-300 hover:-translate-y-0.5"
              >
                <p className="text-4xl font-semibold tracking-[-0.03em] text-slate-50">
                  {item.value}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {item.label}
                </p>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
