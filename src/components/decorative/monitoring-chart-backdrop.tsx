const VIEW_W = 1200;
const VIEW_H = 320;
const STEPS = 200;

function chartY(v: number) {
  const top = 42;
  const h = 236;
  return top + ((90 - v) / 90) * h;
}

function buildPath(getV: (i: number) => number): string {
  let d = "";
  for (let i = 0; i <= STEPS; i++) {
    const x = (i / STEPS) * VIEW_W;
    const y = chartY(getV(i));
    d += i === 0 ? `M${x.toFixed(1)} ${y.toFixed(1)}` : `L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

function tkaltSeries(i: number) {
  const spikeCenter = 52;
  const dist = Math.abs(i - spikeCenter);
  if (dist > 14) return 16;
  if (dist > 8) return 16 + (14 - dist) * 2;
  return 16 + (82 - 16) * Math.max(0, 1 - dist / 8);
}

function vnetzSquare(i: number) {
  const phase = Math.floor(i / 5) % 2;
  return phase === 0 ? 21 : 2;
}

const series = {
  tnetz: (i: number) => 58 + Math.sin(i / 9) * 0.35,
  tww: (i: number) => 40 + Math.sin(i / 11) * 5 + Math.sin(i / 4) * 1.8,
  tsoll: () => 40.5,
  orange: () => 30.2,
  tkalt: tkaltSeries,
  vnetz: vnetzSquare,
  vtw: (i: number) => 9 + Math.sin(i / 6.5) * 3.2 + Math.sin(i / 2.1) * 0.8,
};

function ChartSvg() {
  const paths = {
    tnetz: buildPath(series.tnetz),
    tww: buildPath(series.tww),
    orange: buildPath(series.orange),
    tkalt: buildPath(series.tkalt),
    vnetz: buildPath(series.vnetz),
    vtw: buildPath(series.vtw),
  };

  const tsollY = chartY(series.tsoll());

  const gridV = [0, 80, 160, 240, 320, 400, 480, 560, 640, 720, 800, 880, 960, 1040, 1120, 1200];
  const gridH = [42, 90, 138, 186, 234, 278];

  const markers = [280, 560, 880];

  return (
    <svg
      className="h-full w-full shrink-0"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect width={VIEW_W} height={VIEW_H} fill="rgb(2 6 23 / 0.35)" />

      {gridV.map((x) => (
        <line
          key={`gv-${x}`}
          x1={x}
          y1={36}
          x2={x}
          y2={VIEW_H - 8}
          stroke="rgb(51 65 85 / 0.22)"
          strokeWidth={1}
        />
      ))}
      {gridH.map((y) => (
        <line
          key={`gh-${y}`}
          x1={12}
          y1={y}
          x2={VIEW_W - 12}
          y2={y}
          stroke="rgb(51 65 85 / 0.18)"
          strokeWidth={1}
        />
      ))}

      {markers.map((x) => (
        <line
          key={`mk-${x}`}
          x1={x}
          y1={36}
          x2={x}
          y2={VIEW_H - 14}
          stroke="rgb(74 222 128 / 0.35)"
          strokeWidth={1.5}
        />
      ))}

      <line
        x1={12}
        y1={tsollY}
        x2={VIEW_W - 12}
        y2={tsollY}
        stroke="rgb(74 222 128 / 0.55)"
        strokeWidth={1.2}
        strokeDasharray="6 5"
      />

      <path
        d={paths.tnetz}
        fill="none"
        stroke="rgb(248 250 252 / 0.45)"
        strokeWidth={1.35}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={paths.tww}
        fill="none"
        stroke="rgb(56 189 248 / 0.5)"
        strokeWidth={1.25}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={paths.orange}
        fill="none"
        stroke="rgb(251 146 60 / 0.45)"
        strokeWidth={1.2}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={paths.tkalt}
        fill="none"
        stroke="rgb(248 113 113 / 0.55)"
        strokeWidth={1.35}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={paths.vnetz}
        fill="none"
        stroke="rgb(250 204 21 / 0.45)"
        strokeWidth={1.15}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={paths.vtw}
        fill="none"
        stroke="rgb(134 239 172 / 0.4)"
        strokeWidth={1.15}
        vectorEffect="non-scaling-stroke"
      />

      <text
        x={VIEW_W - 10}
        y={chartY(58)}
        fill="rgb(148 163 184 / 0.35)"
        fontSize={9}
        fontFamily="ui-monospace, monospace"
        textAnchor="end"
      >
        TNetz
      </text>
      <text
        x={VIEW_W - 10}
        y={chartY(40)}
        fill="rgb(148 163 184 / 0.35)"
        fontSize={9}
        fontFamily="ui-monospace, monospace"
        textAnchor="end"
      >
        TWW
      </text>
      <text
        x={VIEW_W - 10}
        y={chartY(16)}
        fill="rgb(148 163 184 / 0.35)"
        fontSize={9}
        fontFamily="ui-monospace, monospace"
        textAnchor="end"
      >
        TKalt
      </text>
    </svg>
  );
}

export function MonitoringChartBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden opacity-[0.4] md:opacity-[0.48]"
      aria-hidden
    >
      <div className="flex h-full w-[200%] animate-dashboard-pan will-change-transform">
        <ChartSvg />
        <ChartSvg />
      </div>
    </div>
  );
}
