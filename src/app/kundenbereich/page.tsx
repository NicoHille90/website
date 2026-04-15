import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CUSTOMER_COOKIE_NAME } from "@/lib/auth";

export default async function KundenbereichPage() {
  const cookieStore = await cookies();
  const hasAccess = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value === "ok";

  if (!hasAccess) {
    redirect("/kundenbereich/login");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100 md:px-10">
      <div className="mx-auto w-full max-w-4xl rounded-3xl border border-slate-700/70 bg-slate-900/90 p-8 md:p-12">
        <p className="mb-4 text-xs uppercase tracking-[0.12em] text-slate-400">
          Geschützter Bereich
        </p>
        <h1 className="text-3xl leading-tight font-semibold tracking-[-0.03em] md:text-5xl">
          Willkommen im Kundenbereich
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
          Dieser Bereich ist passwortgeschützt. Hier können wir als nächstes
          projektspezifische Inhalte wie Reportings, Meilensteine oder
          Dokumente einbauen.
        </p>
      </div>
    </main>
  );
}
