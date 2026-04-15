import type { Quartal } from "@/lib/wartungsplan-payload";

export type QuartalsMatrixZeile = {
  /** 1-basierte Zeilennummer in der Maske */
  nr: number;
  taetigkeit: string;
  intervall: string;
  /** Berechnete Termine (nur innerhalb des Quartals) */
  termine: Date[];
  /** Kurzer Hinweis bei Sonderfällen */
  hinweis?: string;
};

/** Erster und letzter Tag des Quartals (lokal, 0 Uhr) */
export function getQuartalZeitraum(
  jahr: number,
  quartal: Quartal,
): { start: Date; end: Date } {
  const m0 = (quartal - 1) * 3;
  const start = new Date(jahr, m0, 1);
  const end = new Date(jahr, m0 + 3, 0);
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function istWerktag(d: Date): boolean {
  const t = d.getDay();
  return t >= 1 && t <= 5;
}

function kopiereDatum(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Alle Werktage (Mo–Fr) zwischen start und end inkl. */
function werktageImZeitraum(start: Date, end: Date): Date[] {
  const out: Date[] = [];
  const cur = kopiereDatum(start);
  const bis = kopiereDatum(end);
  while (cur <= bis) {
    if (istWerktag(cur)) out.push(kopiereDatum(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

/** Montage im Zeitraum (jeweils 0 Uhr lokales Datum) */
function montageImZeitraum(start: Date, end: Date): Date[] {
  const out: Date[] = [];
  const cur = kopiereDatum(start);
  const bis = kopiereDatum(end);
  while (cur <= bis) {
    if (cur.getDay() === 1) out.push(kopiereDatum(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

/** 15. jedes Kalendermonats im Quartal */
function fuenfzehnterJedenMonatsImQuartal(start: Date, end: Date): Date[] {
  const out: Date[] = [];
  let cur = new Date(start.getFullYear(), start.getMonth(), 15);
  while (cur < start) {
    cur.setMonth(cur.getMonth() + 1);
    cur.setDate(15);
  }
  while (cur <= end) {
    out.push(kopiereDatum(cur));
    cur.setMonth(cur.getMonth() + 1);
    cur.setDate(15);
  }
  return out;
}

/** Mitte des Quartals (Mitte des mittleren Monats) */
function mitteQuartal(start: Date, end: Date): Date[] {
  const t = start.getTime() + (end.getTime() - start.getTime()) / 2;
  return [new Date(t)];
}

function normalisiereIntervall(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue");
}

/**
 * Leitet aus Freitext-Intervall Vorschläge für Termine im Quartal ab.
 * Heuristik — im Betrieb ggf. anpassen.
 */
export function termineAusIntervall(
  intervallRaw: string,
  start: Date,
  end: Date,
): { termine: Date[]; hinweis?: string } {
  const s = normalisiereIntervall(intervallRaw);
  if (!s) {
    return { termine: [], hinweis: "Kein Intervall angegeben." };
  }

  if (
    s.includes("betriebsstunden") ||
    s.includes("nach stunden") ||
    s.includes("stunden")
  ) {
    return {
      termine: [],
      hinweis: "Nach Stunden — Termine nicht automatisch planbar.",
    };
  }

  if (s.includes("taeglich") || s === "tag") {
    const alle = werktageImZeitraum(start, end);
    if (alle.length > 18) {
      return {
        termine: alle.slice(0, 12),
        hinweis: `Mo–Fr insgesamt ca. ${alle.length} Werktage im Quartal (erste 12 angezeigt).`,
      };
    }
    return { termine: alle };
  }

  if (s.includes("2-wochen") || s.includes("zweiwoech") || s.includes("14")) {
    const montage = montageImZeitraum(start, end);
    const zwei = montage.filter((_, i) => i % 2 === 0);
    return {
      termine: zwei,
      hinweis: zwei.length ? undefined : "Keine passenden 2-Wochen-Termine.",
    };
  }

  if (s.includes("woech") || s.includes("woche")) {
    return { termine: montageImZeitraum(start, end) };
  }

  if (s.includes("monat")) {
    return { termine: fuenfzehnterJedenMonatsImQuartal(start, end) };
  }

  if (s.includes("vierteljaehr") || s.includes("quartal")) {
    return { termine: mitteQuartal(start, end) };
  }

  if (s.includes("halbjaehr")) {
    return { termine: mitteQuartal(start, end) };
  }

  if (s.includes("jaehr") || s.includes("jahr")) {
    return {
      termine: mitteQuartal(start, end),
      hinweis: "Jährlich — ein Vorschlag im Quartal.",
    };
  }

  /* Fallback: ein Termin in der Quartalsmitte */
  return {
    termine: mitteQuartal(start, end),
    hinweis: "Intervall nicht erkannt — ein Vorschlag in der Quartalsmitte.",
  };
}

export function berechneQuartalsMatrix(
  jahr: number,
  quartal: Quartal,
  zeilen: { taetigkeit: string; intervall: string }[],
): QuartalsMatrixZeile[] {
  const { start, end } = getQuartalZeitraum(jahr, quartal);
  return zeilen.map((z, i) => {
    const { termine, hinweis } = termineAusIntervall(z.intervall, start, end);
    return {
      nr: i + 1,
      taetigkeit: z.taetigkeit,
      intervall: z.intervall,
      termine,
      hinweis,
    };
  });
}

export function formatDatumKurz(d: Date): string {
  return d.toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/** z. B. „Mo, 15.04.2026“ */
export function formatDatumMitWochentag(d: Date): string {
  return d.toLocaleDateString("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/** yyyy-mm für lokales Kalenderdatum */
export function datumZuMonatsSchluessel(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Die drei Kalendermonate eines Quartals als „yyyy-mm“ */
export function kalendermonatsSchluesselImQuartal(
  jahr: number,
  quartal: Quartal,
): string[] {
  const m0 = (quartal - 1) * 3;
  return [0, 1, 2].map((i) => {
    const monthIndex = m0 + i;
    return `${jahr}-${String(monthIndex + 1).padStart(2, "0")}`;
  });
}

/** Lesbarer Monatstitel, z. B. „April 2026“ */
export function monatsTitelDe(ym: string): string {
  const [yStr, mStr] = ym.split("-");
  const y = Number(yStr);
  const m = Number(mStr) - 1;
  if (!Number.isFinite(y) || m < 0 || m > 11) return ym;
  return new Date(y, m, 1).toLocaleDateString("de-DE", {
    month: "long",
    year: "numeric",
  });
}
