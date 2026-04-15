import Link from "next/link";
import { Container } from "@/components/ui/container";

const navItems = [
  { label: "Problem", href: "#problem" },
  { label: "Leistungen", href: "#leistungen" },
  { label: "Leistungsverzeichnis", href: "#leistungsverzeichnis" },
  { label: "Kundenbereich", href: "/kundenbereich" },
  { label: "Wartungsplan", href: "/wartungsplan" },
  { label: "Kontakt", href: "#kontakt" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between">
        <Link
          href="#top"
          className="text-base font-semibold tracking-tight text-slate-50"
        >
          Nico Hille
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-slate-400 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors duration-300 hover:text-slate-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <a
          href="#kontakt"
          className="inline-flex h-11 items-center justify-center rounded-full bg-slate-100 px-5 text-sm font-medium text-slate-950 transition-all duration-300 hover:bg-white"
        >
          Gespräch anfragen
        </a>
      </Container>
    </header>
  );
}
