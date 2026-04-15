import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";

export type Zustaendig = "werker" | "techniker" | "extern";

export type Quartal = 1 | 2 | 3 | 4;

/** Wie die Zeile bei der Ausführung erfasst wird (beim Anlegen festgelegt) */
export type ErfassungModus = "erledigt" | "wert";

/** Eine Wartungszeile im QR / Payload */
export type WartungsplanRowPayload = {
  t: string;
  i: string;
  z: Zustaendig;
  p: boolean;
  s: boolean;
  m: ErfassungModus;
  sl: string;
  sh: string;
  u: string;
  er?: boolean;
  iv?: string;
  /** Kurz-Signum / Initialen (optional) */
  sg?: string;
};

/** Kompaktes Payload-Format für QR / URL-Fragment (Quartalsbogen) */
export type WartungsplanPayloadV1 = {
  v: 1;
  /** Quartal 1–4 */
  q: Quartal;
  /** Kalenderjahr des Quartals */
  yj: string;
  /** Optional: Stempel-/Auslagedatum am Quartalsbogen (yyyy-mm-dd) */
  wa: string;
  st: string;
  ma: string;
  ty: string;
  an: string;
  ho: string;
  bj: string;
  sr: string;
  sc: string;
  r: WartungsplanRowPayload[];
};

const HASH_PREFIX = "wp=";

export function buildWartungsplanHash(payload: WartungsplanPayloadV1): string {
  const json = JSON.stringify(payload);
  const compressed = compressToEncodedURIComponent(json);
  return `${HASH_PREFIX}${compressed}`;
}

export function parseWartungsplanHash(
  hash: string,
): WartungsplanPayloadV1 | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw.startsWith(HASH_PREFIX)) return null;
  const compressed = raw.slice(HASH_PREFIX.length);
  if (!compressed) return null;
  try {
    const json = decompressFromEncodedURIComponent(compressed);
    if (!json) return null;
    const data = JSON.parse(json) as unknown;
    if (
      typeof data !== "object" ||
      data === null ||
      (data as { v?: unknown }).v !== 1 ||
      !Array.isArray((data as { r?: unknown }).r)
    ) {
      return null;
    }
    return normalizePayload(data as WartungsplanPayloadV1 & { kw?: string });
  } catch {
    return null;
  }
}

function normalizeRow(
  row: Partial<WartungsplanRowPayload>,
): WartungsplanRowPayload {
  const zOk: Zustaendig[] = ["werker", "techniker", "extern"];
  const mod: ErfassungModus =
    row.m === "wert" || row.m === "erledigt" ? row.m : "erledigt";
  return {
    t: String(row.t ?? ""),
    i: String(row.i ?? ""),
    z: zOk.includes(row.z as Zustaendig) ? (row.z as Zustaendig) : "techniker",
    p: Boolean(row.p),
    s: Boolean(row.s),
    m: mod,
    sl: String(row.sl ?? ""),
    sh: String(row.sh ?? ""),
    u: String(row.u ?? ""),
    er: Boolean(row.er),
    iv: String(row.iv ?? ""),
    sg: String(row.sg ?? ""),
  };
}

function clampQuartal(n: number): Quartal {
  if (n >= 1 && n <= 4) return n as Quartal;
  return 1;
}

function quartalFromHeute(): Quartal {
  return clampQuartal(Math.floor(new Date().getMonth() / 3) + 1);
}

/** Alte Payloads (KW) → Quartalslogik: ohne q → aktuelles Quartal */
function normalizePayload(
  data: WartungsplanPayloadV1 & { kw?: string },
): WartungsplanPayloadV1 {
  const rows = data.r.map((row) => normalizeRow(row));
  const jahrFallback = String(new Date().getFullYear());

  let q: Quartal = quartalFromHeute();
  if (typeof data.q === "number") q = clampQuartal(data.q);
  else if (typeof data.q === "string" && /^[1-4]$/.test(data.q)) {
    q = clampQuartal(Number(data.q));
  }

  return {
    v: 1,
    q,
    yj: String(data.yj ?? jahrFallback),
    wa: String(data.wa ?? ""),
    st: String(data.st ?? ""),
    ma: String(data.ma ?? ""),
    ty: String(data.ty ?? ""),
    an: String(data.an ?? ""),
    ho: String(data.ho ?? ""),
    bj: String(data.bj ?? ""),
    sr: String(data.sr ?? ""),
    sc: String(data.sc ?? ""),
    r:
      rows.length > 0
        ? rows
        : [
            normalizeRow({
              t: "",
              i: "",
              z: "techniker",
              p: false,
              s: false,
              m: "erledigt",
              sl: "",
              sh: "",
              u: "",
              sg: "",
            }),
          ],
  };
}
