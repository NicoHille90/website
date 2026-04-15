import Link from "next/link";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function KundenbereichLogin({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const hasError = params.error === "1";

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100 md:px-10">
      <div className="mx-auto w-full max-w-xl rounded-3xl border border-slate-700/60 bg-slate-900/90 p-8 md:p-10">
        <p className="mb-4 text-xs uppercase tracking-[0.12em] text-slate-400">
          Kundenbereich
        </p>
        <h1 className="text-3xl leading-tight font-semibold tracking-[-0.03em] md:text-4xl">
          Zugriff mit Passwort
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Bitte geben Sie das Kundenpasswort ein, um den geschützten Bereich zu
          öffnen.
        </p>

        <form
          action="/api/kundenbereich-login"
          method="post"
          className="mt-8 space-y-4"
        >
          <label className="block text-sm text-slate-300" htmlFor="password">
            Passwort
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none ring-0 transition-colors focus:border-slate-500"
          />
          {hasError ? (
            <p className="text-sm text-rose-300">Passwort ist nicht korrekt.</p>
          ) : null}
          <button
            type="submit"
            className="inline-flex h-12 items-center justify-center rounded-full bg-slate-100 px-7 text-sm font-medium text-slate-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
          >
            Einloggen
          </button>
        </form>

        <Link
          href="/"
          className="mt-6 inline-flex text-sm text-slate-300 transition-colors hover:text-white"
        >
          Zurück zur Startseite
        </Link>
      </div>
    </main>
  );
}
