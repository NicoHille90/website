import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Impressum | NH Consult",
  description: "Impressum und Anbieterkennzeichnung von NH Consult.",
};

export default function ImpressumPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Container className="py-16 md:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Rechtliches
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
          Impressum
        </h1>
        <div className="mt-10 max-w-2xl space-y-8 text-base leading-relaxed text-slate-300 [&_a]:text-sky-300 [&_a]:underline-offset-4 hover:[&_a]:underline">
          <section>
            <h2 className="text-lg font-semibold text-slate-50">
              Angaben gemäß § 5 TMG
            </h2>
            <p className="mt-3">
              NH Consult
              <br />
              Böttchergasse 1
              <br />
              09439 Amtsberg
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-50">Kontakt</h2>
            <p className="mt-3">
              Telefon:{" "}
              <a href="tel:+4917635736103">0176 357 361 03</a>
              <br />
              E-Mail:{" "}
              <a href="mailto:nico@nicohille.com">nico@nicohille.com</a>
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-50">
              Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV
            </h2>
            <p className="mt-3">
              Nico Hille
              <br />
              Anschrift wie oben
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-50">
              EU-Streitbeilegung / Verbraucherstreitbeilegung
            </h2>
            <p className="mt-3">
              Die Europäische Kommission stellt eine Plattform zur
              Online-Streitbeilegung (OS) bereit:{" "}
              <a
                href="https://ec.europa.eu/consumers/odr/"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://ec.europa.eu/consumers/odr/
              </a>
              . Unsere E-Mail-Adresse finden Sie oben im Impressum. Wir sind
              nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor
              einer Verbraucherschlichtungsstelle teilzunehmen.
            </p>
          </section>
          <section>
            <h2 className="text-lg text-slate-50">Haftung für Inhalte</h2>
            <p>
              Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene
              Inhalte auf diesen Seiten nach den allgemeinen Gesetzen
              verantwortlich. Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter
              jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde
              Informationen zu überwachen oder nach Umständen zu forschen, die
              auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur
              Entfernung oder Sperrung der Nutzung von Informationen nach den
              allgemeinen Gesetzen bleiben hiervon unberührt.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-50">
              Haftung für Links
            </h2>
            <p className="mt-3">
              Unser Angebot enthält ggf. Links zu externen Websites Dritter, auf
              deren Inhalte wir keinen Einfluss haben. Deshalb können wir für
              diese fremden Inhalte keine Gewähr übernehmen. Für die Inhalte der
              verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber
              der Seiten verantwortlich.
            </p>
          </section>
        </div>
        <p className="mt-14">
          <Link
            href="/"
            className="text-sm text-sky-300 underline-offset-4 hover:underline"
          >
            Zur Startseite
          </Link>
        </p>
      </Container>
    </div>
  );
}
