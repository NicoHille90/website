"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

function euro(n: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function DowntimeCostCalculatorSection() {
  const [open, setOpen] = useState(false);
  const [stillstandStunden, setStillstandStunden] = useState(30);
  const [maschinenStundensatz, setMaschinenStundensatz] = useState(110);

  const verlust = useMemo(
    () => stillstandStunden * maschinenStundensatz,
    [stillstandStunden, maschinenStundensatz],
  );

  return (
    <>
      <div className="fixed top-18 left-4 z-40 space-y-3 md:top-22 md:left-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex h-11 w-11 items-center gap-3 overflow-hidden rounded-full border border-rose-800/70 bg-rose-950/75 px-3 text-left shadow-lg shadow-black/35 backdrop-blur-sm transition-all duration-300 hover:w-72 hover:border-rose-700"
        >
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-rose-400/70 bg-rose-100/10 text-sm font-bold text-rose-200">
            !
          </span>
          <span className="min-w-0 max-w-0 overflow-hidden opacity-0 transition-all duration-300 group-hover:max-w-[13rem] group-hover:opacity-100">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-300">
              Risiko-Rechner
            </span>
            <span className="mt-0.5 block text-xs text-rose-100">
              {euro(3300)} Verlust
            </span>
          </span>
        </button>

        <Link
          href="/wartungsplan"
          className="group flex h-11 w-11 items-center gap-3 overflow-hidden rounded-full border border-emerald-700/60 bg-emerald-950/65 px-3 text-left shadow-lg shadow-black/30 backdrop-blur-sm transition-all duration-300 hover:w-72 hover:border-emerald-600"
        >
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-300/70 bg-emerald-100/10 text-xs text-emerald-100">
            🙂
          </span>
          <span className="min-w-0 max-w-0 overflow-hidden opacity-0 transition-all duration-300 group-hover:max-w-[13rem] group-hover:opacity-100">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
              Kostenlos
            </span>
            <span className="mt-0.5 block text-xs text-emerald-100">
              Wartungsplan starten
            </span>
          </span>
        </Link>
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div className="mx-auto mt-16 w-full max-w-4xl">
            <div
              className="rounded-3xl border border-rose-900/45 bg-gradient-to-br from-rose-950/35 via-slate-900/85 to-slate-900/90 p-7 shadow-2xl shadow-black/50 md:p-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="mb-3 inline-flex items-center rounded-full border border-rose-900/60 bg-rose-950/45 px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-rose-300">
                    Risiko-Rechner
                  </span>
                  <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-slate-50 md:text-4xl">
                    Was kostet ein Maschinenstillstand?
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-600"
                >
                  Schließen
                </button>
              </div>

              <p className="max-w-3xl text-sm leading-relaxed text-slate-300 md:text-base">
                Schon wenige Ausfallstunden summieren sich zu spürbarem
                Umsatzverlust. Der Rechner zeigt nur die direkten Maschinenkosten -
                ohne Folgeeffekte wie Terminverzug, Zusatzschichten oder
                Vertragsstrafen.
              </p>

              <div className="mt-6 grid gap-6 rounded-2xl border border-slate-800/80 bg-slate-950/55 p-5 md:grid-cols-[1.2fr_0.8fr] md:p-6">
                <div className="space-y-6">
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <label
                        htmlFor="stillstand-stunden"
                        className="text-sm font-medium text-slate-200"
                      >
                        Stillstand (Stunden)
                      </label>
                      <span className="font-mono text-sm text-rose-300">
                        {stillstandStunden} h
                      </span>
                    </div>
                    <input
                      id="stillstand-stunden"
                      type="range"
                      min={0}
                      max={120}
                      step={1}
                      value={stillstandStunden}
                      onChange={(e) => setStillstandStunden(Number(e.target.value))}
                      className="w-full accent-rose-500"
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <label
                        htmlFor="maschinenstundensatz"
                        className="text-sm font-medium text-slate-200"
                      >
                        Maschinenstundensatz
                      </label>
                      <span className="font-mono text-sm text-rose-300">
                        {euro(maschinenStundensatz)} / h
                      </span>
                    </div>
                    <input
                      id="maschinenstundensatz"
                      type="range"
                      min={50}
                      max={400}
                      step={5}
                      value={maschinenStundensatz}
                      onChange={(e) =>
                        setMaschinenStundensatz(Number(e.target.value))
                      }
                      className="w-full accent-rose-500"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-rose-900/45 bg-rose-950/25 p-5">
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-rose-300/90">
                    Geschätzter direkter Verlust
                  </p>
                  <p className="mt-3 text-3xl font-semibold tracking-tight text-rose-100 md:text-4xl">
                    {euro(verlust)}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300">
                    {stillstandStunden} h x {euro(maschinenStundensatz)} ={" "}
                    {euro(verlust)}
                  </p>
                  <p className="mt-5 border-t border-rose-900/40 pt-4 text-sm text-rose-200">
                    Jede vermiedene Ausfallstunde entlastet direkt Marge und
                    Lieferfähigkeit.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
