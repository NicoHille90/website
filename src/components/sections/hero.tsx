import Image from "next/image";
import { Container } from "@/components/ui/container";

const valuePoints = [
  "Stillstände systematisch reduzieren statt nur Störungen zu verwalten.",
  "Klare Struktur für Wartung, Priorisierung und technische Stabilität.",
  "Direkt im Betrieb, praxisnah und umsetzungsorientiert.",
  "Weniger operative Unruhe. Mehr Wirkung in der Instandhaltung.",
];

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-14 pb-18 md:pt-20 md:pb-26">
      <Container>
        <div className="animate-fade-up grid items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">
          <div className="order-2 space-y-8 lg:order-1">
            <p className="inline-flex items-center rounded-full border border-slate-700/80 bg-slate-900/70 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-slate-300">
              Instandhaltungsberatung für produzierende Unternehmen
            </p>

            <h1 className="max-w-4xl text-balance text-5xl leading-[0.98] font-semibold tracking-[-0.04em] text-slate-50 md:text-7xl">
              Weniger Stillstand. Mehr Struktur. Mehr Wirkung in Ihrer
              Instandhaltung.
            </h1>

            <p className="max-w-2xl text-lg leading-relaxed text-slate-400 md:text-xl">
              Ich unterstütze produzierende Unternehmen dabei, ihre
              Instandhaltung klarer aufzustellen, Störungen gezielt zu senken
              und technische Abläufe wirksam zu stabilisieren.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <a
                href="#kontakt"
                className="inline-flex h-12 items-center justify-center rounded-full bg-slate-100 px-7 text-sm font-medium text-slate-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
              >
                Erstgespräch anfragen
              </a>
              <a
                href="#problem"
                className="inline-flex h-12 items-center justify-center rounded-full border border-slate-600/80 bg-slate-900/40 px-7 text-sm font-medium text-slate-100 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-500 hover:bg-slate-900/70"
              >
                Mehr erfahren
              </a>
            </div>

            <div className="animate-fade-up-delayed rounded-3xl border border-slate-800/90 bg-slate-900/80 p-8 text-slate-200 shadow-2xl shadow-black/40">
              <p className="mb-6 text-sm uppercase tracking-[0.14em] text-slate-400">
                Ihr Nutzen
              </p>
              <ul className="space-y-5">
                {valuePoints.map((point) => (
                  <li
                    key={point}
                    className="border-t border-slate-700/60 pt-5 text-sm leading-relaxed text-slate-300 first:border-t-0 first:pt-0"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="animate-fade-up-delayed relative order-1 mx-auto w-full max-w-md lg:order-2 lg:mx-0 lg:max-w-none">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl border border-slate-800/90 shadow-2xl shadow-black/50 ring-1 ring-white/5">
              <Image
                src="/images/hero-smart-factory.png"
                alt="Techniker mit Tablet vor vernetzter Fertigung und Datenvisualisierung in der Produktion"
                fill
                className="object-cover object-[center_25%]"
                sizes="(max-width: 1024px) 100vw, 44vw"
                priority
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/20" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
