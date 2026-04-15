import Link from "next/link";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-slate-950 text-slate-400">
      <Container className="py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Adressbuch
            </p>
            <address className="mt-3 not-italic leading-relaxed text-slate-300">
              <span className="font-medium text-slate-100">NH Consult</span>
              <br />
              Böttchergasse 1
              <br />
              09439 Amtsberg
              <br />
              <a
                href="tel:+4917635736103"
                className="mt-2 inline-block text-slate-300 transition-colors hover:text-sky-300"
              >
                0176 357 361 03
              </a>
              <br />
              <a
                href="mailto:nico@nicohille.com"
                className="inline-block text-slate-300 transition-colors hover:text-sky-300"
              >
                nico@nicohille.com
              </a>
            </address>
          </div>
          <nav
            aria-label="Rechtliches"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm"
          >
            <Link
              href="/impressum"
              className="text-slate-300 underline-offset-4 transition-colors hover:text-sky-300 hover:underline"
            >
              Impressum
            </Link>
            <Link
              href="/datenschutz"
              className="text-slate-300 underline-offset-4 transition-colors hover:text-sky-300 hover:underline"
            >
              Datenschutz
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
