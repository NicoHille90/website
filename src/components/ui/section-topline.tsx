import type { ReactNode } from "react";

type SectionToplineProps = {
  kicker: string;
  title: string;
  description?: ReactNode;
  className?: string;
};

export function SectionTopline({
  kicker,
  title,
  description,
  className = "",
}: SectionToplineProps) {
  return (
    <div className={`mb-12 max-w-3xl ${className}`.trim()}>
      <span className="mb-4 inline-flex items-center rounded-full border border-slate-800/90 bg-slate-900/70 px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
        {kicker}
      </span>
      <h2 className="text-3xl leading-tight font-semibold tracking-[-0.03em] text-slate-50 md:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
          {description}
        </p>
      ) : null}
    </div>
  );
}
