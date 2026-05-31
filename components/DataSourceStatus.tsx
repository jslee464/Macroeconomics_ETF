type DataSourceStatusProps = {
  fred?: "live" | "unavailable" | "not-used";
  fmp?: "live" | "yahoo" | "mixed" | "unavailable" | "not-used";
  missingFredKey?: boolean;
  missingFmpKey?: boolean;
};

function sourceClass(source: "live" | "yahoo" | "mixed" | "unavailable" | "not-used") {
  if (source === "live") {
    return "border-emerald-700 bg-emerald-950/50 text-emerald-200";
  }

  if (source === "yahoo" || source === "mixed") {
    return "border-cyan-700 bg-cyan-950/50 text-cyan-200";
  }

  if (source === "unavailable") {
    return "border-rose-800 bg-rose-950/50 text-rose-200";
  }

  return "border-slate-700 bg-slate-900 text-slate-400";
}

function sourceLabel(
  provider: "FRED" | "FMP",
  source: "live" | "yahoo" | "mixed" | "unavailable" | "not-used",
) {
  if (source === "live") {
    return `${provider} live`;
  }

  if (source === "yahoo") {
    return "Yahoo Finance live";
  }

  if (source === "mixed") {
    return "FMP/Yahoo live";
  }

  if (source === "unavailable") {
    return `${provider} unavailable`;
  }

  return `${provider} not used`;
}

export function DataSourceStatus({
  fred = "not-used",
  fmp = "not-used",
  missingFredKey = false,
  missingFmpKey = false,
}: DataSourceStatusProps) {
  const warnings = [
    missingFredKey ? "FRED_API_KEY is missing, so FRED-backed data will be unavailable." : null,
    missingFmpKey ? "FMP_API_KEY is missing. The app will try Yahoo Finance for ETF data." : null,
  ].filter(Boolean);

  return (
    <section className="mt-6 space-y-3">
      <div className="flex flex-wrap gap-2">
        <span className={`rounded-md border px-3 py-2 text-sm font-semibold ${sourceClass(fred)}`}>
          Data source: {sourceLabel("FRED", fred)}
        </span>
        <span className={`rounded-md border px-3 py-2 text-sm font-semibold ${sourceClass(fmp)}`}>
          Data source: {sourceLabel("FMP", fmp)}
        </span>
      </div>
      {warnings.length > 0 ? (
        <div className="rounded-lg border border-amber-700 bg-amber-950/40 p-4 text-sm leading-6 text-amber-100">
          <p className="font-semibold">API key warning</p>
          {warnings.map((warning) => (
            <p key={warning} className="mt-1">
              {warning}
            </p>
          ))}
        </div>
      ) : null}
    </section>
  );
}
