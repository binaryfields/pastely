import { languageInfo, OTHER_COLOR } from "@/shared/lib/languages";

interface LanguageMixProps {
  languages: { language: string; count: number }[];
  sampleSize: number;
}

/** Counts from the newest snippets; labeled as a sample, never as site-wide stats (PRD D-14). */
export function LanguageMix({ languages, sampleSize }: LanguageMixProps) {
  const max = Math.max(1, ...languages.map((entry) => entry.count));
  return (
    <section aria-labelledby="language-mix-heading">
      <div className="flex items-baseline gap-2">
        <h2 id="language-mix-heading" className="text-sm font-medium">
          Language mix
        </h2>
        <span className="text-muted-foreground text-[13px]">last {sampleSize}</span>
      </div>
      <ul className="mt-3.5 flex flex-col gap-2.5">
        {languages.map(({ language, count }) => {
          const info = language === "other" ? { label: "Other", color: OTHER_COLOR } : languageInfo(language);
          return (
            <li
              key={language}
              className="grid grid-cols-[12px_88px_minmax(0,1fr)_28px] items-center gap-x-2.5 text-sm"
            >
              <span aria-hidden="true" className="size-3 rounded-[3px]" style={{ background: info.color }} />
              <span className="truncate">{info.label}</span>
              <span aria-hidden="true" className="bg-secondary h-1.5 overflow-hidden rounded-full">
                <span
                  className="block h-1.5 rounded-full"
                  style={{ width: `${(count / max) * 100}%`, background: info.color }}
                />
              </span>
              <span className="text-muted-foreground text-right font-mono text-[13px]">{count}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
