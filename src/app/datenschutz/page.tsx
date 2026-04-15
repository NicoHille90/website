import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Datenschutz | NH Consult",
  description: "Informationen zur Verarbeitung personenbezogener Daten bei NH Consult.",
};

export default function DatenschutzPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Container className="py-16 md:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Rechtliches
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
          Datenschutzerklärung
        </h1>
        <div className="mt-10 max-w-2xl space-y-8 text-base leading-relaxed text-slate-300 [&_a]:text-sky-300 [&_a]:underline-offset-4 hover:[&_a]:underline">
          <section>
            <h2 className="text-lg font-semibold text-slate-50">
              1. Verantwortlicher
            </h2>
            <p className="mt-3">
              Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO)
              ist:
            </p>
            <p className="mt-3">
              NH Consult
              <br />
              Böttchergasse 1
              <br />
              09439 Amtsberg
              <br />
              Telefon:{" "}
              <a href="tel:+4917635736103">0176 357 361 03</a>
              <br />
              E-Mail:{" "}
              <a href="mailto:nico@nicohille.com">nico@nicohille.com</a>
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-50">
              2. Allgemeines zur Datenverarbeitung
            </h2>
            <p className="mt-3">
              Wir verarbeiten personenbezogene Daten nur, soweit dies zur
              Bereitstellung einer funktionsfähigen Website sowie unserer Inhalte
              und Leistungen erforderlich ist. Die Verarbeitung erfolgt
              regelmäßig nur nach Einwilligung oder soweit eine Rechtsgrundlage
              im Rahmen der DSGVO besteht.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-50">
              3. Hosting und Aufruf der Website
            </h2>
            <p className="mt-3">
              Beim Aufruf dieser Website werden durch den Hosting-Anbieter und
              unsere Systeme technisch notwendige Daten verarbeitet (z. B.
              IP-Adresse, Zeitpunkt des Zugriffs, angeforderte Datei). Die
              Verarbeitung dient der sicheren und stabilen Bereitstellung des
              Onlineangebots gemäß Art. 6 Abs. 1 lit. f DSGVO.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-50">
              4. Kontakt per E-Mail
            </h2>
            <p className="mt-3">
              Wenn Sie uns per E-Mail kontaktieren, werden die von Ihnen
              mitgeteilten Daten (z. B. E-Mail-Adresse, Inhalt der Nachricht)
              zur Bearbeitung der Anfrage verarbeitet. Rechtsgrundlage ist Art. 6
              Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen bzw. Vertrag) bzw.
              Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der
              Beantwortung von Anfragen). Die Daten werden gelöscht, sobald sie
              für die Erreichung des Zwecks nicht mehr erforderlich sind, sofern
              keine gesetzlichen Aufbewahrungspflichten entgegenstehen.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-50">
              5. Kundenbereich
            </h2>
            <p className="mt-3">
              Sofern Sie unseren passwortgeschützten Kundenbereich nutzen,
              verarbeiten wir die hierfür erforderlichen Daten (z. B.
              Zugangsdaten, Sitzungsinformationen) zur Authentifizierung und zum
              Schutz des Bereichs. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO
              bzw. Art. 6 Abs. 1 lit. f DSGVO.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-50">6. Ihre Rechte</h2>
            <p className="mt-3">
              Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung
              (Art. 16 DSGVO), Löschung (Art. 17 DSGVO), Einschränkung der
              Verarbeitung (Art. 18 DSGVO), Datenübertragbarkeit (Art. 20 DSGVO)
              sowie Widerspruch gegen die Verarbeitung (Art. 21 DSGVO). Sofern
              eine Verarbeitung auf Einwilligung beruht, können Sie diese
              jederzeit mit Wirkung für die Zukunft widerrufen.
            </p>
            <p className="mt-3">
              Sie haben zudem das Recht, sich bei einer Datenschutzaufsichtsbehörde
              zu beschweren (Art. 77 DSGVO).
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
