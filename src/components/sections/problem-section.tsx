import { Container } from "@/components/ui/container";
import { SectionTopline } from "@/components/ui/section-topline";

const problems = [
  "Störungen werden im Tagesgeschäft gelöst, aber die Ursachen bleiben bestehen.",
  "Wartung findet statt, wirkt jedoch nicht als stabiles System.",
  "Produktion, Technik und Instandhaltung arbeiten im Dauerreaktionsmodus.",
  "Verbesserungen bleiben liegen, weil operative Hektik alles überlagert.",
];

export function ProblemSection() {
  return (
    <section id="problem" className="py-20 md:py-28">
      <Container>
        <SectionTopline
          kicker="Problemverständnis"
          title="Wenn Instandhaltung nur noch reagiert, wird Verbesserung unmöglich."
          description="Typische Symptome zeigen sich selten einzeln. In der Summe bremsen sie Stabilität, Planbarkeit und Entwicklung im Betrieb."
        />

        <div className="grid gap-4 md:grid-cols-2">
          {problems.map((problem, index) => (
            <article
              key={problem}
              className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/55 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-slate-600"
            >
              <div className="pointer-events-none absolute -top-16 -right-14 h-36 w-36 rounded-full bg-cyan-500/10 blur-2xl transition-opacity duration-300 group-hover:opacity-80" />
              <div className="relative">
                <span className="mb-4 inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-slate-700 bg-slate-950/70 px-2 text-xs font-semibold text-cyan-300">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-lg leading-relaxed text-slate-200">{problem}</p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
