"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  berechneQuartalsMatrix,
  datumZuMonatsSchluessel,
  formatDatumKurz,
  formatDatumMitWochentag,
  getQuartalZeitraum,
  kalendermonatsSchluesselImQuartal,
  monatsTitelDe,
} from "@/lib/quartals-matrix";
import {
  buildWartungsplanHash,
  parseWartungsplanHash,
  type ErfassungModus,
  type Quartal,
  type WartungsplanPayloadV1,
  type Zustaendig,
} from "@/lib/wartungsplan-payload";

const QUARTAL_MONATE: Record<Quartal, string> = {
  1: "Januar–März",
  2: "April–Juni",
  3: "Juli–September",
  4: "Oktober–Dezember",
};

type MaintenanceRow = {
  id: string;
  taetigkeit: string;
  intervall: string;
  zustaendig: Zustaendig;
  abschaltenNoetig: boolean;
  waehrendBetrieb: boolean;
  /** Beim Anlegen: nur Haken vs. Messwert */
  erfassungModus: ErfassungModus;
  sollMin: string;
  sollMax: string;
  einheit: string;
  /** Ausführung */
  erledigt: boolean;
  istWert: string;
  /** Initialen / Kurz-Signum zur Zeile */
  signum: string;
};

function sollBereichText(row: MaintenanceRow): string {
  const a = row.sollMin.trim();
  const b = row.sollMax.trim();
  const u = row.einheit.trim();
  if (a && b) return `${a} … ${b}${u ? ` ${u}` : ""}`;
  if (a || b) return `${a}${b}`.trim() + (u ? ` ${u}` : "");
  return u || "—";
}

/** Freitext für die Monatsliste: was vor Ort zu prüfen ist */
function checkpunkteBeschreibung(row: MaintenanceRow): string {
  const bits: string[] = [];
  bits.push(
    row.erfassungModus === "erledigt"
      ? "Kontrolle per Erledigt-Haken"
      : "Messwert gegen Sollbereich",
  );
  if (row.abschaltenNoetig) bits.push("P: Abschalten der Anlage nötig");
  if (row.waehrendBetrieb) bits.push("S: während Betrieb möglich");
  if (row.erfassungModus === "wert") {
    const s = sollBereichText(row);
    if (s && s !== "—") bits.push(`Sollbereich: ${s}`);
  }
  return bits.join(" · ");
}

function quartalFromHeute(): Quartal {
  return (Math.floor(new Date().getMonth() / 3) + 1) as Quartal;
}

/** Lokales Datum yyyy-mm-dd (ohne UTC-Verschiebung) */
function localIsoDate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDeIsoDate(iso: string) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function newRow(): MaintenanceRow {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    taetigkeit: "",
    intervall: "",
    zustaendig: "techniker",
    abschaltenNoetig: false,
    waehrendBetrieb: false,
    erfassungModus: "erledigt",
    sollMin: "",
    sollMax: "",
    einheit: "",
    erledigt: false,
    istWert: "",
    signum: "",
  };
}

const zustaendigLabels: Record<Zustaendig, string> = {
  werker: "Werker",
  techniker: "Techniker",
  extern: "Extern",
};

const zustaendigShort: Record<Zustaendig, string> = {
  werker: "W",
  techniker: "T",
  extern: "E",
};

type MonatsTerminEintrag = {
  nr: number;
  datum: Date;
  datumLabel: string;
  wartungsart: string;
  checkpunkte: string;
  intervall: string;
  hinweisRow?: string;
};

function EmptyBox({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-3 w-3 shrink-0 border border-black align-middle ${className}`}
    />
  );
}

/** Signum: handschriftlich oder kurz erfasst */
function SignumZelle({
  value,
  onChange,
  isPrint,
}: {
  value: string;
  onChange?: (v: string) => void;
  isPrint: boolean;
}) {
  if (isPrint) {
    const t = value.trim();
    return (
      <span className="inline-flex min-h-[1rem] min-w-[3rem] items-end justify-center border-b border-neutral-900 px-0.5 text-[7px] leading-none">
        {t || "\u00a0"}
      </span>
    );
  }
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      maxLength={12}
      className="w-full min-w-[3rem] max-w-[5rem] rounded border border-slate-600 bg-slate-950 px-1 py-0.5 text-center text-xs text-slate-100 outline-none focus:border-slate-500"
      placeholder=" "
      autoComplete="off"
    />
  );
}

/** Nur Platz zum Eintragen (Monatsblätter: je Termin separat) */
function SignumZelleLeer({ isPrint }: { isPrint: boolean }) {
  if (isPrint) {
    return (
      <span className="inline-flex min-h-[1rem] min-w-[3rem] items-end justify-center border-b border-neutral-900 px-0.5">
        {"\u00a0"}
      </span>
    );
  }
  return (
    <span
      className="inline-block min-h-[1.5rem] min-w-[3rem] border-b border-dashed border-slate-600"
      title="Signum"
    />
  );
}

function AusfuehrungLeer({
  row,
  isPrint,
}: {
  row: MaintenanceRow | undefined;
  isPrint: boolean;
}) {
  const kasten = (cl: string) =>
    isPrint ? (
      <EmptyBox className={cl} />
    ) : (
      <span
        className={`inline-block shrink-0 rounded border border-slate-500 align-middle ${cl}`}
        aria-hidden
      />
    );
  if (!row) {
    return (
      <span className={isPrint ? "text-neutral-500" : "text-slate-500"}>—</span>
    );
  }
  if (row.erfassungModus === "erledigt") {
    return (
      <span
        className={`inline-flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 ${isPrint ? "text-[7px]" : "text-xs"}`}
      >
        {kasten(isPrint ? "h-2.5 w-2.5" : "h-3.5 w-3.5")}
        <span>offen</span>
        <span className="opacity-40">·</span>
        {kasten(isPrint ? "h-2.5 w-2.5" : "h-3.5 w-3.5")}
        <span>erledigt</span>
      </span>
    );
  }
  const ul = isPrint
    ? "inline-block min-w-[4.5rem] border-b border-neutral-900 align-bottom"
    : "inline-block min-w-[5rem] border-b border-slate-500 align-bottom";
  return (
    <span className={isPrint ? "text-left text-[7px]" : "text-left text-sm"}>
      Ist:{" "}
      <span className={`${ul} font-mono`}>{"\u00a0".repeat(12)}</span>
    </span>
  );
}

type MonatsWartungsbogenProps = {
  monatTitel: string;
  eintraege: MonatsTerminEintrag[];
  rows: MaintenanceRow[];
  quartal: Quartal;
  planJahrNum: number;
  maschine: string;
  standort: string;
  typ: string;
  ansprechpartner: string;
  servicehotline: string;
  baujahr: string;
  seriennummer: string;
  steuerung: string;
  wartungAm: string;
  heute: string;
  emptyHint: string;
  variant: "screen" | "print";
};

function MonatsWartungsbogen(props: MonatsWartungsbogenProps) {
  const {
    monatTitel,
    eintraege,
    rows,
    quartal,
    planJahrNum,
    maschine,
    standort,
    typ,
    ansprechpartner,
    servicehotline,
    baujahr,
    seriennummer,
    steuerung,
    wartungAm,
    heute,
    emptyHint,
    variant,
  } = props;
  const isPrint = variant === "print";

  const boxFrame = isPrint
    ? "mb-2.5 grid grid-cols-1 gap-x-3 gap-y-1 border border-neutral-900 p-2.5 text-[8.5px] leading-snug sm:grid-cols-2"
    : "mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-sm sm:grid-cols-2";

  const legendBar = isPrint
    ? "mb-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 border border-neutral-900 px-2 py-1 text-[8px] leading-tight"
    : "mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-slate-800 px-3 py-2 text-xs text-slate-400";

  const tableCls = isPrint
    ? "wartungsplan-print-table w-full border-collapse border border-neutral-900 text-[7.25px] leading-snug"
    : "w-full min-w-[900px] border-collapse text-sm";

  const th = (align: "left" | "center" = "left", extra = "") => {
    const a = align === "center" ? "text-center" : "text-left";
    return isPrint
      ? `border border-neutral-900 px-1 py-1 text-[7px] font-semibold text-neutral-900 ${a} ${extra}`
      : `border-b border-slate-700 bg-slate-950/80 px-2 py-2 ${a} text-xs font-medium text-slate-400 ${extra}`;
  };

  const td = (extra = "") =>
    isPrint
      ? `border border-neutral-900 px-1 py-1 align-top text-neutral-900 ${extra}`
      : `border-b border-slate-800/80 px-2 py-2 align-top text-slate-200 ${extra}`;

  const calBar = isPrint
    ? "mt-2.5 flex justify-center gap-7 border border-neutral-900 py-1 text-[8px] font-medium tracking-widest text-neutral-800"
    : "mt-4 flex justify-center gap-6 rounded border border-slate-800 py-2 text-xs text-slate-500";

  const footBox = isPrint
    ? "mt-2.5 space-y-2 border border-neutral-900 p-2.5 text-[9px] leading-snug"
    : "mt-4 space-y-3 rounded-xl border border-slate-800 p-4 text-sm";

  return (
    <div
      className={
        isPrint ? "text-black wartungsplan-monatsblatt text-[9px] leading-normal" : ""
      }
    >
      <div
        className={
          isPrint
            ? "mb-2.5 flex flex-wrap items-end justify-between gap-2 border-b border-neutral-900 pb-1.5"
            : "mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-700 pb-3"
        }
      >
        <h2
          className={
            isPrint
              ? "text-[13px] font-bold tracking-tight text-neutral-900"
              : "text-lg font-bold text-slate-100"
          }
        >
          Monats-Wartungsplan{" "}
          <span className={isPrint ? "font-semibold" : "font-semibold text-indigo-200"}>
            {monatTitel}
          </span>
          <span className={isPrint ? "font-normal text-neutral-700" : "font-normal"}>
            {" "}
            · Q{quartal} {planJahrNum}
          </span>
        </h2>
        <span
          className={
            isPrint ? "text-[8px] tabular-nums text-neutral-600" : "text-sm text-slate-500"
          }
        >
          Stand: {heute}
        </span>
      </div>

      {!isPrint ? (
        <p className="mb-4 text-sm leading-relaxed text-slate-400">
          Gilt für <strong className="text-slate-300">{monatTitel}</strong>. Zeilen
          verweisen auf die gleiche Positionsnummer im Quartals-Hauptbogen.
        </p>
      ) : null}

      <div className={boxFrame}>
        <div>
          <strong>Maschine:</strong>{" "}
          <span
            className={
              isPrint ? "border-b border-neutral-400" : "border-b border-slate-600"
            }
          >
            {maschine || (isPrint ? "\u00a0".repeat(28) : "—")}
          </span>
        </div>
        <div>
          <strong>Standort:</strong>{" "}
          <span
            className={
              isPrint ? "border-b border-neutral-400" : "border-b border-slate-600"
            }
          >
            {standort || (isPrint ? "\u00a0".repeat(28) : "—")}
          </span>
        </div>
        <div>
          <strong>Typ:</strong>{" "}
          <span className={isPrint ? "border-b border-neutral-400" : "border-b border-slate-600"}>
            {typ || "—"}
          </span>
        </div>
        <div>
          <strong>Seriennummer:</strong>{" "}
          <span className={isPrint ? "border-b border-neutral-400" : "border-b border-slate-600"}>
            {seriennummer || "—"}
          </span>
        </div>
        <div>
          <strong>Baujahr:</strong>{" "}
          <span className={isPrint ? "border-b border-neutral-400" : "border-b border-slate-600"}>
            {baujahr || "—"}
          </span>
        </div>
        <div>
          <strong>Steuerung:</strong>{" "}
          <span className={isPrint ? "border-b border-neutral-400" : "border-b border-slate-600"}>
            {steuerung || "—"}
          </span>
        </div>
        <div className={isPrint ? "sm:col-span-2" : "sm:col-span-2"}>
          <strong>Ansprechpartner:</strong>{" "}
          <span className={isPrint ? "border-b border-neutral-400" : "border-b border-slate-600"}>
            {ansprechpartner || "—"}
          </span>
          {" · "}
          <strong>Servicehotline:</strong>{" "}
          <span className={isPrint ? "border-b border-neutral-400" : "border-b border-slate-600"}>
            {servicehotline || "—"}
          </span>
        </div>
        <div className={isPrint ? "sm:col-span-2 border-t border-neutral-300 pt-1.5" : "sm:col-span-2 border-t border-slate-800 pt-3"}>
          <strong>Quartalsbogen am Stand (Stempel, optional):</strong>{" "}
          <span
            className={
              isPrint
                ? "border-b border-neutral-600 font-medium"
                : "border-b border-slate-500 font-medium text-slate-200"
            }
          >
            {wartungAm ? formatDeIsoDate(wartungAm) : isPrint ? "\u00a0".repeat(18) : "—"}
          </span>
        </div>
      </div>

      <div className={legendBar}>
        <span className="font-semibold">Intervall durchführen:</span>
        <span className="flex items-center gap-0.5">
          <EmptyBox className={isPrint ? "" : "border-slate-500"} /> i.O.
        </span>
        <span className="flex items-center gap-0.5">
          <EmptyBox className={isPrint ? "" : "border-slate-500"} /> n.i.O.
        </span>
        <span
          className={
            isPrint
              ? "ml-2 border-l border-neutral-400 pl-2"
              : "ml-2 border-l border-slate-600 pl-2"
          }
        >
          <strong>P</strong> Abschalten der Anlage notwendig
        </span>
        <span>
          <strong>S</strong> Tätigkeit während Betrieb möglich
        </span>
      </div>

      <div className={isPrint ? "" : "overflow-x-auto rounded-xl border border-slate-800/80"}>
        <table className={tableCls}>
          <thead>
            <tr className={isPrint ? "bg-neutral-100" : ""}>
              <th className={`${th("center", "w-6")}`}>#</th>
              <th className={th("center", "w-[6.5rem]")}>Termin</th>
              <th className={th("left")}>Prüfen / Tätigkeit</th>
              <th className={th("center")}>Int.</th>
              <th className={th("center")}>Zust.</th>
              <th className={th("center")}>P</th>
              <th className={th("center")}>S</th>
              <th className={th("center")}>Art</th>
              <th className={th("left")}>Soll (Bereich)</th>
              <th className={th("center")}>Ausführung</th>
              <th className={th("center", "w-[3.25rem]")}>Signum</th>
            </tr>
          </thead>
          <tbody>
            {eintraege.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className={
                    isPrint
                      ? "border border-neutral-900 px-2 py-3 text-neutral-600"
                      : `${td()} text-slate-500`
                  }
                >
                  {emptyHint}
                </td>
              </tr>
            ) : (
              eintraege.map((e, idx) => {
                const row = rows[e.nr - 1];
                return (
                  <tr
                    key={`${e.nr}-${e.datum.getTime()}-${idx}`}
                    className={isPrint ? "print:break-inside-avoid" : ""}
                  >
                    <td className={`${td("text-center")}`}>{idx + 1}</td>
                    <td
                      className={`${td("text-center font-mono tabular-nums")} ${isPrint ? "text-[7px] whitespace-nowrap" : "whitespace-nowrap text-indigo-200/90"}`}
                    >
                      {e.datumLabel}
                    </td>
                    <td className={`${td("leading-snug")}`}>
                      {isPrint ? (
                        <>
                          <div className="font-medium leading-tight">
                            {row?.taetigkeit?.trim() || "—"}
                            <span className="font-normal text-neutral-600">
                              {" "}
                              · Ref. {e.nr}
                            </span>
                          </div>
                          {e.hinweisRow ? (
                            <div className="mt-0.5 text-[6.5px] italic leading-tight text-neutral-600">
                              {e.hinweisRow}
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <>
                          <div className="font-medium">
                            {row?.taetigkeit?.trim() || "—"}{" "}
                            <span className="text-slate-500">
                              (Hauptbogen Nr. {e.nr})
                            </span>
                          </div>
                          {e.hinweisRow ? (
                            <div className="mt-1 text-xs text-amber-200/80">
                              {e.hinweisRow}
                            </div>
                          ) : null}
                          {row ? (
                            <div className="mt-1 text-xs text-slate-500">
                              {e.checkpunkte}
                            </div>
                          ) : null}
                        </>
                      )}
                    </td>
                    <td className={`${td("text-center")}`}>
                      {row?.intervall?.trim() || e.intervall?.trim() || "—"}
                    </td>
                    <td className={`${td("text-center")}`}>
                      {row ? zustaendigShort[row.zustaendig] : "—"}
                    </td>
                    <td className={`${td("py-0.5 text-center")}`}>
                      {row?.abschaltenNoetig ? (
                        <span className="font-bold">P</span>
                      ) : (
                        <EmptyBox className={isPrint ? "mx-auto h-2.5 w-2.5" : "mx-auto border-slate-500"} />
                      )}
                    </td>
                    <td className={`${td("py-0.5 text-center")}`}>
                      {row?.waehrendBetrieb ? (
                        <span className="font-bold">S</span>
                      ) : (
                        <EmptyBox className={isPrint ? "mx-auto h-2.5 w-2.5" : "mx-auto border-slate-500"} />
                      )}
                    </td>
                    <td className={`${td("text-center")}`}>
                      {row
                        ? row.erfassungModus === "wert"
                          ? "Wert"
                          : "OK"
                        : "—"}
                    </td>
                    <td className={`${td("leading-tight")}`}>
                      {row && row.erfassungModus === "wert"
                        ? sollBereichText(row)
                        : "—"}
                    </td>
                    <td className={`${td("text-center")}`}>
                      <AusfuehrungLeer row={row} isPrint={isPrint} />
                    </td>
                    <td className={`${td("text-center")}`}>
                      <SignumZelleLeer isPrint={isPrint} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className={calBar}>
        <span>Sa</span>
        <span>So</span>
        <span>Mo</span>
        <span>Di</span>
        <span>Mi</span>
        <span>Do</span>
        <span>Fr</span>
      </div>

      <div className={footBox}>
        <div className="flex flex-wrap items-end gap-2">
          <span className="font-semibold">
            {isPrint ? "Ausführung / Kontrolle am:" : "Monatswartung / Kontrolle ausgeführt am:"}
          </span>
          <span
            className={
              isPrint
                ? "min-w-[10rem] flex-1 border-b border-neutral-900"
                : "min-w-[10rem] flex-1 border-b border-slate-600"
            }
          >
            {isPrint ? "\u00a0".repeat(24) : "\u00a0"}
          </span>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <span className="font-semibold">Unterschrift:</span>
          <span
            className={
              isPrint
                ? "min-w-[14rem] flex-1 border-b border-neutral-900"
                : "min-w-[14rem] flex-1 border-b border-slate-600"
            }
          >
            &nbsp;
          </span>
        </div>
        <div className="flex items-center gap-2">
          <EmptyBox className={isPrint ? "" : "border-slate-500"} />
          <span>
            Abweichung mit Vorgesetztem besprochen und dokumentiert
          </span>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <span className="font-semibold">Name:</span>
          <span
            className={
              isPrint
                ? "min-w-[12rem] flex-1 border-b border-neutral-900"
                : "min-w-[12rem] flex-1 border-b border-slate-600"
            }
          >
            &nbsp;
          </span>
        </div>
      </div>

      {isPrint ? (
        <footer className="mt-3 border-t border-neutral-400 pt-2">
          <p className="text-justify text-[6.75px] leading-snug text-neutral-700">
            <span className="font-semibold text-neutral-900">Planungshinweis. </span>
            Die Spalte „Termin“ enthält rechnerische Vorschläge. Abweichungen vom
            Plan sind zulässig; Ausführung, Terminänderungen, Bemerkungen und
            Signum je Zeile sind ausschließlich in diesem Formular festzuhalten.
          </p>
          <p className="mt-2 text-center text-[7px] font-medium tracking-wide text-neutral-800">
            Nico Hille Instandhaltungsberatung
          </p>
        </footer>
      ) : (
        <p className="mt-4 text-center text-xs text-slate-600">
          Nico Hille Instandhaltungsberatung
        </p>
      )}
    </div>
  );
}

export function MaintenancePlanGenerator() {
  const [quartal, setQuartal] = useState<Quartal>(() => quartalFromHeute());
  const [planJahr, setPlanJahr] = useState(() =>
    String(new Date().getFullYear()),
  );
  /** Optional: Stempel-/Auslagedatum am Quartalsbogen (yyyy-mm-dd) */
  const [wartungAm, setWartungAm] = useState("");
  const [standort, setStandort] = useState("");
  const [maschine, setMaschine] = useState("");
  const [typ, setTyp] = useState("");
  const [ansprechpartner, setAnsprechpartner] = useState("");
  const [servicehotline, setServicehotline] = useState("");
  const [baujahr, setBaujahr] = useState("");
  const [seriennummer, setSeriennummer] = useState("");
  const [steuerung, setSteuerung] = useState("");
  const [rows, setRows] = useState<MaintenanceRow[]>(() => [
    newRow(),
    newRow(),
    newRow(),
    newRow(),
    newRow(),
  ]);

  const heute = useMemo(
    () =>
      new Intl.DateTimeFormat("de-DE", {
        dateStyle: "medium",
      }).format(new Date()),
    [],
  );

  const addRow = useCallback(() => {
    setRows((r) => [...r, newRow()]);
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows((r) => (r.length <= 1 ? r : r.filter((x) => x.id !== id)));
  }, []);

  const updateRow = useCallback(
    (id: string, patch: Partial<Omit<MaintenanceRow, "id">>) => {
      setRows((r) =>
        r.map((row) => (row.id === id ? { ...row, ...patch } : row)),
      );
    },
    [],
  );

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const [origin, setOrigin] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [copyDone, setCopyDone] = useState(false);
  const hashHydrated = useRef(false);

  useEffect(() => {
    setOrigin(
      typeof window !== "undefined" ? window.location.origin : "",
    );
  }, []);

  const planPayload = useMemo((): WartungsplanPayloadV1 => {
    return {
      v: 1,
      q: quartal,
      yj: planJahr,
      wa: wartungAm,
      st: standort,
      ma: maschine,
      ty: typ,
      an: ansprechpartner,
      ho: servicehotline,
      bj: baujahr,
      sr: seriennummer,
      sc: steuerung,
      r: rows.map((row) => ({
        t: row.taetigkeit,
        i: row.intervall,
        z: row.zustaendig,
        p: row.abschaltenNoetig,
        s: row.waehrendBetrieb,
        m: row.erfassungModus,
        sl: row.sollMin,
        sh: row.sollMax,
        u: row.einheit,
        er: row.erledigt,
        iv: row.istWert,
        sg: row.signum,
      })),
    };
  }, [
    quartal,
    planJahr,
    wartungAm,
    standort,
    maschine,
    typ,
    ansprechpartner,
    servicehotline,
    baujahr,
    seriennummer,
    steuerung,
    rows,
  ]);

  const shareHash = useMemo(
    () => buildWartungsplanHash(planPayload),
    [planPayload],
  );

  const shareUrl = useMemo(() => {
    if (!origin) return "";
    return `${origin}/wartungsplan#${shareHash}`;
  }, [origin, shareHash]);

  useEffect(() => {
    if (!shareUrl) return;
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 2,
      color: { dark: "#020617", light: "#f8fafc" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [shareUrl]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (hashHydrated.current) return;
    hashHydrated.current = true;
    const payload = parseWartungsplanHash(window.location.hash);
    if (!payload) return;

    setQuartal(payload.q);
    setPlanJahr(payload.yj);
    setWartungAm(payload.wa);
    setStandort(payload.st);
    setMaschine(payload.ma);
    setTyp(payload.ty);
    setAnsprechpartner(payload.an);
    setServicehotline(payload.ho);
    setBaujahr(payload.bj);
    setSeriennummer(payload.sr);
    setSteuerung(payload.sc);
    setRows(
      payload.r.map((row, i) => ({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 9)}`,
        taetigkeit: row.t,
        intervall: row.i,
        zustaendig: row.z,
        abschaltenNoetig: row.p,
        waehrendBetrieb: row.s,
        erfassungModus: row.m,
        sollMin: row.sl,
        sollMax: row.sh,
        einheit: row.u,
        erledigt: Boolean(row.er),
        istWert: row.iv ?? "",
        signum: row.sg ?? "",
      })),
    );

    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`,
    );
    setImportNotice(
      "Daten aus dem QR-Code übernommen — Quartal, Jahr, ggf. Stempeldatum am Bogen, Zeilen inkl. Signum, Erfassungsarten und Erledigt-/Messwerte.",
    );
  }, []);

  const copyShareUrl = useCallback(async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyDone(true);
      setTimeout(() => setCopyDone(false), 2000);
    } catch {
      setCopyDone(false);
    }
  }, [shareUrl]);

  const qrTooLong = shareUrl.length > 2600;

  const planJahrNum = useMemo(() => {
    const j = parseInt(planJahr.trim(), 10);
    return Number.isFinite(j) && j > 1900 && j < 2100
      ? j
      : new Date().getFullYear();
  }, [planJahr]);

  const quartalDatumSpan = useMemo(() => {
    const { start, end } = getQuartalZeitraum(planJahrNum, quartal);
    return `${formatDatumKurz(start)} – ${formatDatumKurz(end)}`;
  }, [planJahrNum, quartal]);

  const quartalsMatrix = useMemo(
    () =>
      berechneQuartalsMatrix(
        planJahrNum,
        quartal,
        rows.map((r) => ({
          taetigkeit: r.taetigkeit,
          intervall: r.intervall,
        })),
      ),
    [planJahrNum, quartal, rows],
  );

  const monatslistenMitTerminen = useMemo(() => {
    const ymKeys = kalendermonatsSchluesselImQuartal(planJahrNum, quartal);
    const byMonth = new Map<string, MonatsTerminEintrag[]>();
    for (const k of ymKeys) byMonth.set(k, []);

    quartalsMatrix.forEach((z) => {
      const row = rows[z.nr - 1];
      if (!row) return;
      const zLab = zustaendigLabels[row.zustaendig];
      const titel =
        row.taetigkeit.trim() || `Maßnahme Nr. ${z.nr}`;
      const wartungsartMitZust = `${titel} (${zLab})`;
      const checkpunkte = checkpunkteBeschreibung(row);

      for (const d of z.termine) {
        const key = datumZuMonatsSchluessel(d);
        const list = byMonth.get(key);
        if (!list) continue;
        list.push({
          nr: z.nr,
          datum: d,
          datumLabel: formatDatumMitWochentag(d),
          wartungsart: wartungsartMitZust,
          checkpunkte,
          intervall: z.intervall,
          hinweisRow: z.hinweis,
        });
      }
    });

    for (const [, arr] of byMonth) {
      arr.sort((a, b) => {
        const t = a.datum.getTime() - b.datum.getTime();
        if (t !== 0) return t;
        return a.nr - b.nr;
      });
    }

    return ymKeys.map((ym) => ({
      ym,
      titel: monatsTitelDe(ym),
      eintraege: byMonth.get(ym) ?? [],
    }));
  }, [planJahrNum, quartal, quartalsMatrix, rows]);

  const matrixOhneKalendertermin = useMemo(
    () =>
      quartalsMatrix.filter((z) => {
        if (z.termine.length > 0) return false;
        const row = rows[z.nr - 1];
        const hatInhalt =
          Boolean(z.taetigkeit?.trim()) ||
          Boolean(z.intervall?.trim()) ||
          Boolean(row?.taetigkeit?.trim()) ||
          Boolean(row?.intervall?.trim());
        return hatInhalt;
      }),
    [quartalsMatrix, rows],
  );

  return (
    <div className="wartungsplan-print-root min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 print:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 md:px-6">
          <Link
            href="/"
            className="text-sm font-semibold text-slate-100 hover:text-white"
          >
            Nico Hille
          </Link>
          <Link
            href="/"
            className="text-sm text-slate-400 transition-colors hover:text-slate-200"
          >
            Zur Startseite
          </Link>
        </div>
      </header>

      {/* ——— Eingabe: nur Bildschirm ——— */}
      <main className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-10 print:hidden">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-50 md:text-3xl">
              Quartals-Wartungsplan
            </h1>
            <p className="mt-1 max-w-xl text-sm text-slate-400">
              Ein Bogen pro Quartal: Maschine, Maßnahmen und Erfassung (Erledigt
              oder Messwert) legen Sie hier fest. PDF und QR gelten für genau
              dieses Quartal — passend zur Arbeit im laufenden
              Quartalszyklus.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={addRow}
              className="rounded-full border border-slate-600 bg-slate-900/50 px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-500 hover:bg-slate-800"
            >
              Zeile hinzufügen
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-white"
            >
              PDF erzeugen / Drucken
            </button>
          </div>
        </div>

        {importNotice ? (
          <p
            role="status"
            className="mb-6 rounded-xl border border-emerald-800/50 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-100"
          >
            {importNotice}
          </p>
        ) : null}

        <details
          className="mb-8 rounded-2xl border border-cyan-900/40 bg-slate-900/60 p-5 shadow-xl shadow-black/20 md:p-6"
        >
          <summary className="cursor-pointer list-none text-xs font-medium uppercase tracking-[0.12em] text-cyan-400/90">
            QR-Code zur Übernahme
          </summary>
          <div className="mt-4">
            <p className="mb-4 max-w-2xl text-sm leading-relaxed text-slate-400">
              Der komplette Quartalsbogen liegt im Link: Quartal, Jahr,
              Stammdaten, optional Stempel-/Auslagedatum, jede Zeile inkl. P/S,
              Zuständigkeit,{" "}
              <strong className="text-slate-300">
                Erfassungsart, Sollbereich und Signum
              </strong>
              , Erledigt-/Ist-Werte. Beim Scannen wird alles wiederhergestellt.
            </p>
            {qrTooLong ? (
              <p className="mb-4 rounded-lg border border-amber-800/50 bg-amber-950/30 px-3 py-2 text-xs text-amber-100">
                Der Link ist sehr lang ({shareUrl.length} Zeichen). QR kann je
                nach Drucker schwer lesbar sein — kürzen Sie Texte oder reduzieren
                Sie Zeilen.
              </p>
            ) : null}
            <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
              <div className="shrink-0 rounded-xl border border-slate-700 bg-white p-2">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="QR-Code: Wartungsplan auf dieser Website öffnen"
                    width={240}
                    height={240}
                    className="block h-[240px] w-[240px]"
                  />
                ) : (
                  <div className="flex h-[240px] w-[240px] items-center justify-center bg-slate-100 text-xs text-slate-500">
                    QR wird erzeugt…
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <button
                  type="button"
                  onClick={copyShareUrl}
                  disabled={!shareUrl}
                  className="rounded-full border border-slate-600 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-100 hover:border-slate-500 hover:bg-slate-800 disabled:opacity-40"
                >
                  {copyDone ? "Link kopiert" : "Link kopieren"}
                </button>
                <label className="block text-xs text-slate-500">
                  Vollständiger Link (bei Bedarf manuell teilen)
                  <textarea
                    readOnly
                    rows={3}
                    value={shareUrl}
                    className="mt-1 w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-[11px] leading-snug text-slate-300"
                  />
                </label>
              </div>
            </div>
          </div>
        </details>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 shadow-xl shadow-black/20 md:p-6">
          <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
            Quartal & Standort
          </h2>
          <p className="mb-4 text-xs leading-relaxed text-slate-500">
            Der Quartalsbogen liegt als Plan am Maschinenstand; er gilt für{" "}
            <strong className="text-slate-400">ein Quartal</strong>. Optional
            ein{" "}
            <strong className="text-slate-400">Stempel- oder Auslagedatum</strong>{" "}
            am Bogen eintragen.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-400">Quartal</span>
              <select
                value={quartal}
                onChange={(e) =>
                  setQuartal(Number(e.target.value) as Quartal)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
              >
                <option value={1}>Q1 — {QUARTAL_MONATE[1]}</option>
                <option value={2}>Q2 — {QUARTAL_MONATE[2]}</option>
                <option value={3}>Q3 — {QUARTAL_MONATE[3]}</option>
                <option value={4}>Q4 — {QUARTAL_MONATE[4]}</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-400">Jahr</span>
              <input
                value={planJahr}
                onChange={(e) => setPlanJahr(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
                placeholder="z. B. 2026"
                inputMode="numeric"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-400">Standort</span>
              <input
                value={standort}
                onChange={(e) => setStandort(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
                placeholder="Halle, Linie, …"
              />
            </label>
            <div className="sm:col-span-2 lg:col-span-3">
              <span className="mb-1 block text-sm text-slate-400">
                Bogen ausgelegt / gestempelt am (optional)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={wartungAm}
                  onChange={(e) => setWartungAm(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setWartungAm(localIsoDate())}
                  className="rounded-full border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 hover:bg-slate-800"
                >
                  Heute
                </button>
                <button
                  type="button"
                  onClick={() => setWartungAm("")}
                  className="rounded-full border border-slate-700 px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-800"
                >
                  Leeren
                </button>
                <span className="text-xs text-slate-600">
                  {wartungAm ? formatDeIsoDate(wartungAm) : "—"}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 shadow-xl shadow-black/20 md:p-6">
          <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
            Maschine & Ansprechpartner
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-400">Maschine</span>
              <input
                value={maschine}
                onChange={(e) => setMaschine(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
                placeholder="Bezeichnung"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-400">Typ</span>
              <input
                value={typ}
                onChange={(e) => setTyp(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
                placeholder="Hersteller / Modell"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-400">Ansprechpartner</span>
              <input
                value={ansprechpartner}
                onChange={(e) => setAnsprechpartner(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-400">Servicehotline</span>
              <input
                value={servicehotline}
                onChange={(e) => setServicehotline(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-400">Baujahr</span>
              <input
                value={baujahr}
                onChange={(e) => setBaujahr(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-400">Seriennummer</span>
              <input
                value={seriennummer}
                onChange={(e) => setSeriennummer(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
              />
            </label>
            <label className="block text-sm sm:col-span-2 lg:col-span-3">
              <span className="mb-1 block text-slate-400">Steuerung</span>
              <input
                value={steuerung}
                onChange={(e) => setSteuerung(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-slate-500"
              />
            </label>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-4 shadow-xl shadow-black/20 md:p-5">
          <h2 className="mb-3 px-1 text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
            Wartungsmaßnahmen
          </h2>
          <p className="mb-4 px-1 text-xs leading-relaxed text-slate-500">
            <strong className="text-slate-400">P</strong> /{" "}
            <strong className="text-slate-400">S</strong> wie zuvor. Pro Zeile
            legen Sie fest, ob vor Ort nur{" "}
            <strong className="text-slate-400">Erledigt</strong> angehakt oder
            ein <strong className="text-slate-400">Messwert</strong> eingetragen
            wird — optional mit <strong className="text-slate-400">
              Sollbereich
            </strong>{" "}
            (von/bis, Einheit). Pro Zeile optional{" "}
            <strong className="text-slate-400">Signum</strong> (Initialen).
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-800/80">
            <table className="w-full min-w-[1100px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/50 text-left text-xs text-slate-500">
                  <th className="sticky left-0 z-10 bg-slate-950/95 px-2 py-2 font-medium backdrop-blur-sm">
                    Nr.
                  </th>
                  <th className="min-w-[9rem] px-2 py-2 font-medium">
                    Tätigkeit
                  </th>
                  <th className="w-28 px-2 py-2 font-medium">Intervall</th>
                  <th className="w-32 px-2 py-2 font-medium">Zuständigkeit</th>
                  <th className="w-12 px-1 py-2 text-center font-medium">P</th>
                  <th className="w-12 px-1 py-2 text-center font-medium">S</th>
                  <th className="w-36 px-2 py-2 font-medium">Erfassung</th>
                  <th className="w-20 px-1 py-2 font-medium">Soll von</th>
                  <th className="w-20 px-1 py-2 font-medium">Soll bis</th>
                  <th className="w-16 px-1 py-2 font-medium">Einh.</th>
                  <th className="w-24 px-2 py-2 text-center font-medium">
                    Erledigt
                  </th>
                  <th className="min-w-[6rem] px-2 py-2 font-medium">
                    Ist-Wert
                  </th>
                  <th className="w-20 px-2 py-2 text-center font-medium">
                    Signum
                  </th>
                  <th className="w-10 px-1" aria-hidden />
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-800/60 last:border-0"
                  >
                    <td className="sticky left-0 z-10 bg-slate-950/90 px-2 py-2 align-top text-slate-500 backdrop-blur-sm">
                      {index + 1}
                    </td>
                    <td className="px-2 py-2 align-top">
                      <input
                        value={row.taetigkeit}
                        onChange={(e) =>
                          updateRow(row.id, { taetigkeit: e.target.value })
                        }
                        className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100 outline-none focus:border-slate-500"
                        placeholder="Prüfung / Maßnahme"
                      />
                    </td>
                    <td className="px-2 py-2 align-top">
                      <input
                        value={row.intervall}
                        onChange={(e) =>
                          updateRow(row.id, { intervall: e.target.value })
                        }
                        className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100 outline-none focus:border-slate-500"
                        list="intervall-vorschlaege"
                      />
                    </td>
                    <td className="px-2 py-2 align-top">
                      <select
                        value={row.zustaendig}
                        onChange={(e) =>
                          updateRow(row.id, {
                            zustaendig: e.target.value as Zustaendig,
                          })
                        }
                        className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100 outline-none focus:border-slate-500"
                      >
                        {(Object.keys(zustaendigLabels) as Zustaendig[]).map(
                          (key) => (
                            <option key={key} value={key}>
                              {zustaendigLabels[key]}
                            </option>
                          ),
                        )}
                      </select>
                    </td>
                    <td className="px-1 py-2 text-center align-top">
                      <input
                        type="checkbox"
                        checked={row.abschaltenNoetig}
                        onChange={(e) =>
                          updateRow(row.id, {
                            abschaltenNoetig: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-slate-600 bg-slate-950"
                      />
                    </td>
                    <td className="px-1 py-2 text-center align-top">
                      <input
                        type="checkbox"
                        checked={row.waehrendBetrieb}
                        onChange={(e) =>
                          updateRow(row.id, {
                            waehrendBetrieb: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-slate-600 bg-slate-950"
                      />
                    </td>
                    <td className="px-2 py-2 align-top">
                      <select
                        value={row.erfassungModus}
                        onChange={(e) => {
                          const m = e.target.value as ErfassungModus;
                          updateRow(row.id, {
                            erfassungModus: m,
                            ...(m === "erledigt"
                              ? { istWert: "" }
                              : { erledigt: false }),
                          });
                        }}
                        className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100 outline-none focus:border-slate-500"
                      >
                        <option value="erledigt">Nur Erledigt</option>
                        <option value="wert">Messwert</option>
                      </select>
                    </td>
                    <td className="px-1 py-2 align-top">
                      <input
                        value={row.sollMin}
                        onChange={(e) =>
                          updateRow(row.id, { sollMin: e.target.value })
                        }
                        disabled={row.erfassungModus !== "wert"}
                        className="w-full rounded-md border border-slate-700 bg-slate-950 px-1.5 py-1.5 text-slate-100 outline-none focus:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
                        placeholder="min"
                      />
                    </td>
                    <td className="px-1 py-2 align-top">
                      <input
                        value={row.sollMax}
                        onChange={(e) =>
                          updateRow(row.id, { sollMax: e.target.value })
                        }
                        disabled={row.erfassungModus !== "wert"}
                        className="w-full rounded-md border border-slate-700 bg-slate-950 px-1.5 py-1.5 text-slate-100 outline-none focus:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
                        placeholder="max"
                      />
                    </td>
                    <td className="px-1 py-2 align-top">
                      <input
                        value={row.einheit}
                        onChange={(e) =>
                          updateRow(row.id, { einheit: e.target.value })
                        }
                        disabled={row.erfassungModus !== "wert"}
                        className="w-full rounded-md border border-slate-700 bg-slate-950 px-1.5 py-1.5 text-slate-100 outline-none focus:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
                        placeholder="z. B. bar"
                      />
                    </td>
                    <td className="px-2 py-2 text-center align-top">
                      <input
                        type="checkbox"
                        checked={row.erledigt}
                        onChange={(e) =>
                          updateRow(row.id, { erledigt: e.target.checked })
                        }
                        disabled={row.erfassungModus !== "erledigt"}
                        title="Maßnahme erledigt"
                        className="h-4 w-4 rounded border-slate-600 bg-slate-950 disabled:cursor-not-allowed disabled:opacity-30"
                      />
                    </td>
                    <td className="px-2 py-2 align-top">
                      <input
                        value={row.istWert}
                        onChange={(e) =>
                          updateRow(row.id, { istWert: e.target.value })
                        }
                        disabled={row.erfassungModus !== "wert"}
                        className="w-full min-w-[5rem] rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100 outline-none focus:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
                        placeholder="Ist"
                      />
                    </td>
                    <td className="px-1 py-2 align-top">
                      <SignumZelle
                        value={row.signum}
                        onChange={(v) => updateRow(row.id, { signum: v })}
                        isPrint={false}
                      />
                    </td>
                    <td className="px-1 align-top">
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        className="rounded px-1.5 py-0.5 text-sm text-slate-500 hover:bg-slate-800 hover:text-rose-300"
                        title="Zeile entfernen"
                        aria-label="Zeile entfernen"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <datalist id="intervall-vorschlaege">
            <option value="wöchentlich" />
            <option value="2-wöchentlich" />
            <option value="monatlich" />
            <option value="vierteljährlich" />
            <option value="halbjährlich" />
            <option value="jährlich" />
            <option value="nach Betriebsstunden" />
          </datalist>
        </section>

        <details
          className="mt-5 rounded-2xl border border-indigo-900/50 bg-slate-900/50 p-5 shadow-xl shadow-black/20 md:p-6"
          open
        >
          <summary className="cursor-pointer list-none text-xs font-medium uppercase tracking-[0.12em] text-indigo-300/90">
            Quartalsmatrix — ein Blatt pro Monat
          </summary>
          <div className="mt-4">
            <p className="mb-8 text-sm leading-relaxed text-slate-400">
              Aus <strong className="text-slate-300">Intervall</strong> und{" "}
              <strong className="text-slate-300">
                Q{quartal} {planJahrNum}
              </strong>{" "}
              berechnete Termine. Pro Kalendermonat ein Blatt im gleichen Aufbau
              wie der Quartals-Hauptbogen: Stammdaten, Legende, Tabelle mit
              Termin, Tätigkeit, Intervall, Zuständigkeit, P/S, Art, Soll und{" "}
              <strong className="text-slate-300">leeren Feldern zur Ausführung</strong>{" "}
              (offen/erledigt bzw. Ist-Wert). Zeitraum:{" "}
              <span className="font-mono text-slate-300">{quartalDatumSpan}</span>
              . Beim Druck: eine Druckseite pro Monat.
            </p>

            <div className="space-y-10">
              {monatslistenMitTerminen.map(({ ym, titel, eintraege }) => (
                <div
                  key={ym}
                  className="min-h-[min(70vh,52rem)] rounded-2xl border border-slate-800/90 bg-slate-950/50 p-5 shadow-inner shadow-black/20 md:p-7"
                >
                  <MonatsWartungsbogen
                    monatTitel={titel}
                    eintraege={eintraege}
                    rows={rows}
                    quartal={quartal}
                    planJahrNum={planJahrNum}
                    maschine={maschine}
                    standort={standort}
                    typ={typ}
                    ansprechpartner={ansprechpartner}
                    servicehotline={servicehotline}
                    baujahr={baujahr}
                    seriennummer={seriennummer}
                    steuerung={steuerung}
                    wartungAm={wartungAm}
                    heute={heute}
                    emptyHint="Keine Terminvorschläge für diesen Monat."
                    variant="screen"
                  />
                </div>
              ))}
            </div>

            <details className="mt-6 rounded-xl border border-slate-800 bg-slate-950/30 p-4">
              <summary className="cursor-pointer text-sm font-medium text-slate-400">
                Tabellarische Übersicht (alle Zeilen)
              </summary>
              <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800/80">
                <table className="w-full min-w-[640px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/50 text-left text-xs text-slate-500">
                      <th className="px-3 py-2 font-medium">Nr.</th>
                      <th className="min-w-[8rem] px-3 py-2 font-medium">
                        Tätigkeit
                      </th>
                      <th className="w-32 px-3 py-2 font-medium">Intervall</th>
                      <th className="px-3 py-2 font-medium">Vorschlag Termine</th>
                      <th className="px-3 py-2 font-medium">Hinweis</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quartalsMatrix.map((z) => (
                      <tr
                        key={z.nr}
                        className="border-b border-slate-800/60 last:border-0"
                      >
                        <td className="px-3 py-2 text-slate-500">{z.nr}</td>
                        <td className="px-3 py-2 text-slate-200">
                          {z.taetigkeit || "—"}
                        </td>
                        <td className="px-3 py-2 text-slate-400">
                          {z.intervall || "—"}
                        </td>
                        <td className="px-3 py-2 text-slate-200">
                          {z.termine.length > 0
                            ? z.termine.map((d) => formatDatumKurz(d)).join(" · ")
                            : "—"}
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-500">
                          {z.hinweis ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </details>

        <p className="mt-8 text-center text-xs text-slate-600">
          PDF-Vorschau im Druckdialog: Hauptbogen und anschließend je ein
          Monatsblatt der Quartalsmatrix (eine Seite pro Monat).
        </p>
      </main>

      <div className="hidden print:block">
        <div className="wartungsplan-a4 wartungsplan-hauptbogen mx-auto box-border min-h-0 bg-white p-3 text-[9px] leading-normal text-black print:break-after-page print:p-2.5">
          <div className="mb-2.5 flex flex-wrap items-end justify-between gap-2 border-b border-neutral-900 pb-1.5">
            <h1 className="text-[13px] font-bold tracking-tight text-neutral-900">
              Quartals-Wartungsplan{" "}
              <span className="font-semibold">
                Q{quartal} {planJahr || "—"}
              </span>
              {wartungAm ? (
                <span className="ml-1 font-normal text-neutral-800">
                  · Stempel: {formatDeIsoDate(wartungAm)}
                </span>
              ) : null}
            </h1>
            <span className="text-[8px] tabular-nums text-neutral-600">
              Stand: {heute}
            </span>
          </div>

          <p className="mb-2.5 text-[8px] leading-snug text-neutral-800">
            Planungszeitraum: {QUARTAL_MONATE[quartal]} {planJahr || "—"}. Der
            Bogen liegt am Maschinenstand; die Einzelnachweise erfolgen je Zeile
            (inkl. Signum). Anschließend Monatspläne mit Terminvorschlägen.
          </p>

          <div className="mb-2.5 grid grid-cols-1 gap-x-3 gap-y-1 border border-neutral-900 p-2.5 text-[8.5px] leading-snug sm:grid-cols-2">
            <div>
              <strong>Maschine:</strong>{" "}
              <span className="border-b border-neutral-400">
                {maschine || "\u00a0".repeat(28)}
              </span>
            </div>
            <div>
              <strong>Standort:</strong>{" "}
              <span className="border-b border-neutral-400">
                {standort || "\u00a0".repeat(28)}
              </span>
            </div>
            <div>
              <strong>Typ:</strong>{" "}
              <span className="border-b border-neutral-400">{typ || "—"}</span>
            </div>
            <div>
              <strong>Seriennummer:</strong>{" "}
              <span className="border-b border-neutral-400">
                {seriennummer || "—"}
              </span>
            </div>
            <div>
              <strong>Baujahr:</strong>{" "}
              <span className="border-b border-neutral-400">
                {baujahr || "—"}
              </span>
            </div>
            <div>
              <strong>Steuerung:</strong>{" "}
              <span className="border-b border-neutral-400">
                {steuerung || "—"}
              </span>
            </div>
            <div className="sm:col-span-2">
              <strong>Ansprechpartner:</strong>{" "}
              <span className="border-b border-neutral-400">
                {ansprechpartner || "—"}
              </span>
              {" · "}
              <strong>Servicehotline:</strong>{" "}
              <span className="border-b border-neutral-400">
                {servicehotline || "—"}
              </span>
            </div>
            <div className="sm:col-span-2 border-t border-neutral-200 pt-1">
              <strong>Bogen am Stand (Stempel, optional):</strong>{" "}
              <span className="border-b border-neutral-600 font-medium">
                {wartungAm ? formatDeIsoDate(wartungAm) : "\u00a0".repeat(18)}
              </span>
            </div>
          </div>

          <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 border border-neutral-900 px-2 py-1 text-[8px] leading-tight">
            <span className="font-semibold">Intervall durchführen:</span>
            <span className="flex items-center gap-0.5">
              <EmptyBox /> i.O.
            </span>
            <span className="flex items-center gap-0.5">
              <EmptyBox /> n.i.O.
            </span>
            <span className="ml-2 border-l border-neutral-400 pl-2">
              <strong>P</strong> Abschalten der Anlage notwendig
            </span>
            <span>
              <strong>S</strong> Tätigkeit während Betrieb möglich
            </span>
          </div>

          <table className="wartungsplan-print-table w-full border-collapse border border-neutral-900 text-[7.25px] leading-snug">
            <thead>
              <tr className="bg-neutral-100">
                <th className="border border-neutral-900 px-1 py-1 text-center text-[7px] font-semibold">
                  #
                </th>
                <th className="border border-neutral-900 px-1 py-1 text-left text-[7px] font-semibold">
                  Prüfen / Tätigkeit
                </th>
                <th className="border border-neutral-900 px-1 py-1 text-center text-[7px] font-semibold">
                  Int.
                </th>
                <th className="border border-neutral-900 px-1 py-1 text-center text-[7px] font-semibold">
                  Zust.
                </th>
                <th className="border border-neutral-900 px-1 py-1 text-center text-[7px] font-semibold">
                  P
                </th>
                <th className="border border-neutral-900 px-1 py-1 text-center text-[7px] font-semibold">
                  S
                </th>
                <th className="border border-neutral-900 px-1 py-1 text-center text-[7px] font-semibold">
                  Art
                </th>
                <th className="border border-neutral-900 px-1 py-1 text-left text-[7px] font-semibold">
                  Soll (Bereich)
                </th>
                <th className="border border-neutral-900 px-1 py-1 text-center text-[7px] font-semibold">
                  Ausführung
                </th>
                <th className="border border-neutral-900 px-1 py-1 text-center text-[7px] font-semibold">
                  Signum
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id} className="print:break-inside-avoid">
                  <td className="border border-neutral-900 px-1 py-1 text-center align-top tabular-nums">
                    {index + 1}
                  </td>
                  <td className="border border-neutral-900 px-1 py-1 align-top leading-snug">
                    {row.taetigkeit || " "}
                  </td>
                  <td className="border border-neutral-900 px-1 py-1 align-top text-center">
                    {row.intervall || "—"}
                  </td>
                  <td className="border border-neutral-900 px-1 py-1 text-center align-top">
                    {zustaendigShort[row.zustaendig]}
                  </td>
                  <td className="border border-neutral-900 py-1 text-center align-top">
                    {row.abschaltenNoetig ? (
                      <span className="font-bold">P</span>
                    ) : (
                      <EmptyBox />
                    )}
                  </td>
                  <td className="border border-neutral-900 py-1 text-center align-top">
                    {row.waehrendBetrieb ? (
                      <span className="font-bold">S</span>
                    ) : (
                      <EmptyBox />
                    )}
                  </td>
                  <td className="border border-neutral-900 px-1 py-1 text-center align-top">
                    {row.erfassungModus === "wert" ? "Wert" : "OK"}
                  </td>
                  <td className="border border-neutral-900 px-1 py-1 align-top leading-tight">
                    {row.erfassungModus === "wert" ? sollBereichText(row) : "—"}
                  </td>
                  <td className="border border-neutral-900 px-1 py-1 align-top text-center">
                    {row.erfassungModus === "erledigt" ? (
                      <span>{row.erledigt ? "☑ erledigt" : "☐ offen"}</span>
                    ) : (
                      <span className="text-left">
                        Ist:{" "}
                        <span className="border-b border-neutral-900 font-mono">
                          {row.istWert || "\u00a0".repeat(8)}
                        </span>
                      </span>
                    )}
                  </td>
                  <td className="border border-neutral-900 px-1 py-1 align-middle text-center">
                    <SignumZelle value={row.signum} isPrint={true} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-2.5 flex justify-center gap-7 border border-neutral-900 py-1 text-[8px] font-medium tracking-widest text-neutral-800">
            <span>Sa</span>
            <span>So</span>
            <span>Mo</span>
            <span>Di</span>
            <span>Mi</span>
            <span>Do</span>
            <span>Fr</span>
          </div>

          <div className="mt-2.5 space-y-2 border border-neutral-900 p-2.5 text-[9px] leading-snug">
            <div className="flex flex-wrap items-end gap-2">
              <span className="font-semibold">
                Kenntnisnahme / Freigabe Plan (optional):
              </span>
              <span className="min-w-[14rem] flex-1 border-b border-neutral-900">
                &nbsp;
              </span>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <span className="font-semibold">Unterschrift:</span>
              <span className="min-w-[14rem] flex-1 border-b border-neutral-900">
                &nbsp;
              </span>
            </div>
            <div className="flex items-center gap-2">
              <EmptyBox />
              <span>
                Abweichung mit Vorgesetztem besprochen und dokumentiert
              </span>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <span className="font-semibold">Name:</span>
              <span className="min-w-[12rem] flex-1 border-b border-neutral-900">
                &nbsp;
              </span>
            </div>
          </div>

          <footer className="mt-3 border-t border-neutral-400 pt-2">
            <p className="text-center text-[7px] font-medium tracking-wide text-neutral-800">
              Nico Hille Instandhaltungsberatung
            </p>
          </footer>
        </div>

        {monatslistenMitTerminen.map((block, idx) => (
          <div
            key={block.ym}
            className={`wartungsplan-a4 mx-auto box-border min-h-0 bg-white p-3 text-black print:p-2.5 ${
              idx < monatslistenMitTerminen.length - 1 ||
              matrixOhneKalendertermin.length > 0
                ? "print:break-after-page"
                : ""
            }`}
          >
            <MonatsWartungsbogen
              monatTitel={block.titel}
              eintraege={block.eintraege}
              rows={rows}
              quartal={quartal}
              planJahrNum={planJahrNum}
              maschine={maschine}
              standort={standort}
              typ={typ}
              ansprechpartner={ansprechpartner}
              servicehotline={servicehotline}
              baujahr={baujahr}
              seriennummer={seriennummer}
              steuerung={steuerung}
              wartungAm={wartungAm}
              heute={heute}
              emptyHint="Keine Terminvorschläge für diesen Monat."
              variant="print"
            />
          </div>
        ))}

        {matrixOhneKalendertermin.length > 0 ? (
          <div className="wartungsplan-a4 mx-auto box-border min-h-0 bg-white p-3 text-[9px] text-black print:p-2.5">
            <div className="mb-2 flex flex-wrap items-end justify-between gap-1 border-b border-neutral-900 pb-1.5">
              <span className="text-[11px] font-bold text-neutral-900">
                Planung: ohne Kalendertermin
              </span>
              <span className="text-[8px] tabular-nums text-neutral-600">
                Stand: {heute}
              </span>
            </div>
            <p className="mb-2 text-[8px] leading-snug text-neutral-800">
              Kein automatischer Termin im Quartal — manuell koordinieren und in
              der jeweiligen Zeile des Quartals-Hauptbogens dokumentieren.
            </p>
            <ul className="list-outside list-disc pl-4 text-[8px] leading-snug text-neutral-900">
              {matrixOhneKalendertermin.map((z) => (
                <li key={z.nr} className="mb-0.5">
                  <span className="font-semibold">Nr. {z.nr}</span>{" "}
                  {z.taetigkeit.trim() || "—"}
                  {z.intervall.trim() ? ` · ${z.intervall.trim()}` : ""}
                  {z.hinweis ? ` · ${z.hinweis}` : ""}
                </li>
              ))}
            </ul>
            <footer className="mt-4 border-t border-neutral-400 pt-2">
              <p className="text-center text-[7px] font-medium text-neutral-800">
                Nico Hille Instandhaltungsberatung
              </p>
            </footer>
          </div>
        ) : null}
      </div>
    </div>
  );
}
