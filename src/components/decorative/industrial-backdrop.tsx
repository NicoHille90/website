/** Dezente SVG-Motive: Zahnräder, Riemenantrieb, Motor — nur Dekoration (aria-hidden). */

function Cog({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 1.5v2.4M12 20.1v2.4M3.5 12h2.4M18.1 12h2.4M5.64 5.64l1.7 1.7M16.66 16.66l1.7 1.7M5.64 18.36l1.7-1.7M16.66 7.34l1.7-1.7" />
    </svg>
  );
}

function BeltDrive({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 80"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="36" cy="40" r="22" strokeWidth="1.2" opacity="0.85" />
      <circle cx="164" cy="40" r="22" strokeWidth="1.2" opacity="0.85" />
      <path
        d="M58 21 C90 8 110 8 142 21"
        strokeWidth="5"
        opacity="0.28"
      />
      <path d="M58 21 C90 8 110 8 142 21" strokeWidth="1.35" />
      <path d="M58 59 C90 72 110 72 142 59" strokeWidth="5" opacity="0.28" />
      <path d="M58 59 C90 72 110 72 142 59" strokeWidth="1.35" />
    </svg>
  );
}

function MotorOutline({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 140 72"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="8" y="22" width="72" height="36" rx="5" strokeWidth="1.2" />
      <path d="M80 34h28a8 8 0 018 8v4a8 8 0 01-8 8H80" strokeWidth="1.2" />
      <circle cx="124" cy="40" r="10" strokeWidth="1.2" />
      <circle cx="124" cy="40" r="4" strokeWidth="1" opacity="0.6" />
      <path d="M18 22v-8M34 22v-8M50 22v-8" strokeWidth="1" opacity="0.7" />
      <path d="M22 58v6M40 58v6M58 58v6" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

export function IndustrialBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden
    >
      {/* Zweites Zahnrad, kleiner */}
      <div className="absolute -left-10 bottom-[15%] text-slate-400/10 md:bottom-1/4 md:left-4 lg:left-[8%]">
        <Cog className="h-40 w-40 -scale-x-100 md:h-52 md:w-52" />
      </div>

      {/* Riemen / Scheiben */}
      <div className="absolute top-[42%] left-1/2 w-[min(90vw,28rem)] -translate-x-[35%] text-sky-400/10 md:top-[38%] md:-translate-x-1/2">
        <BeltDrive className="h-auto w-full" />
      </div>

      {/* Motor */}
      <div className="absolute right-[6%] bottom-[18%] text-indigo-400/10 md:right-[12%] md:bottom-[22%]">
        <MotorOutline className="h-16 w-auto md:h-20" />
      </div>

      {/* Feine „Förderband“-Linien */}
      <div
        className="absolute -left-20 top-[55%] h-px w-[140%] rotate-[352deg] bg-gradient-to-r from-transparent via-slate-500/15 to-transparent"
        style={{ boxShadow: "0 10px 0 0 rgb(148 163 184 / 0.06), 0 20px 0 0 rgb(148 163 184 / 0.04)" }}
      />
    </div>
  );
}
