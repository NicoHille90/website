import { Container } from "@/components/ui/container";
import { SectionTopline } from "@/components/ui/section-topline";

const MAIL = "nico@nicohille.com";
const MAIL_SUBJECT =
  "Anfrage%20Erstgespr%C3%A4ch%20Instandhaltungsberatung";

export function ContactSection() {
  return (
    <section id="kontakt" className="pt-20 pb-24 md:pt-28 md:pb-32">
      <Container>
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/50 p-8 shadow-xl shadow-black/25 md:p-12">
          <SectionTopline
            kicker="Kontakt"
            title="Lassen Sie uns Ihr Erstgespräch starten."
            description="Wenn Sie Stillstände senken, technische Abläufe stabilisieren und mehr Ruhe in die Instandhaltung bringen wollen, sprechen wir unverbindlich über Ihren Betrieb."
            className="mb-0"
          />

          <div className="mt-10 grid gap-7 border-t border-slate-800/80 pt-8 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs uppercase tracking-[0.1em] text-slate-500">
                Adressbuch
              </p>
              <address className="mt-2 not-italic leading-relaxed text-lg font-medium text-slate-100">
                NH Consult
                <br />
                Böttchergasse 1
                <br />
                09439 Amtsberg
              </address>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.1em] text-slate-500">
                Ansprechpartner
              </p>
              <p className="mt-2 text-lg font-medium text-slate-100">Nico Hille</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.1em] text-slate-500">
                Telefon
              </p>
              <a
                href="tel:+4917635736103"
                className="mt-2 block text-lg font-medium text-slate-100 transition-colors hover:text-sky-300"
              >
                0176 357 361 03
              </a>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.1em] text-slate-500">
                E-Mail
              </p>
              <a
                href={`mailto:${MAIL}`}
                className="mt-2 block text-lg font-medium text-slate-100 transition-colors hover:text-sky-300"
              >
                {MAIL}
              </a>
            </div>
          </div>

          <div className="mt-10">
            <a
              href={`mailto:${MAIL}?subject=${MAIL_SUBJECT}`}
              className="inline-flex h-12 items-center justify-center rounded-full bg-slate-100 px-8 text-sm font-medium text-slate-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
            >
              Erstgespräch anfragen
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
