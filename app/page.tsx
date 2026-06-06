import { Nav } from "@/components/Nav";
import { PeriodCardGrid } from "@/components/PeriodCardGrid";
import { PolicyRatePanel } from "@/components/PolicyRatePanel";
import { DataSourceStatus } from "@/components/DataSourceStatus";
import { AdSenseAd } from "@/components/AdSenseAd";
import {
  MACRO_CATEGORIES,
  getMacroCards,
  getPolicyRateCard,
  hasFredApiKey,
  type MacroCard,
  type MacroCategoryId,
} from "@/lib/fred";

export const dynamic = "force-dynamic";

const macroGuideLinks: Record<string, string> = {
  DGS10: "/guide/treasury-yield-growth-stocks",
  DGS2: "/guide/treasury-yield-growth-stocks",
  T10Y2Y: "/guide/sector-rotation",
  CPIAUCSL: "/guide/cpi-fed-rate",
  PCEPILFE: "/guide/cpi-fed-rate",
  PAYEMS: "/guide/sector-rotation",
  UNRATE: "/guide/sector-rotation",
  ICSA: "/guide/sector-rotation",
};

const macroChartColors: Record<MacroCategoryId, string> = {
  labor: "#38bdf8",
  rates: "#22d3ee",
  inflation: "#f59e0b",
  sentiment: "#fb7185",
};

const longCyclePeriodKeys = ["threeMonth", "oneYear", "fiveYear"] as const;

function latestSuffix(macro: MacroCard) {
  if (macro.unit === "%") {
    return "%";
  }

  if (macro.unit === "K jobs") {
    return "K";
  }

  if (macro.unit === "claims") {
    return " claims";
  }

  if (macro.unit === "billions") {
    return "B";
  }

  return "";
}

function changeSuffix(macro: MacroCard) {
  if (macro.basisPointChange) {
    return " bp";
  }

  if (macro.unit === "%") {
    return " pts";
  }

  if (macro.unit === "K jobs") {
    return "K";
  }

  if (macro.unit === "claims") {
    return " claims";
  }

  if (macro.unit === "billions") {
    return "B";
  }

  return "";
}

function decimals(macro: MacroCard) {
  if (macro.id === "PAYEMS" || macro.id === "ICSA") {
    return 0;
  }

  if (macro.id === "DSPIC96") {
    return 1;
  }

  return 2;
}

export default async function Home() {
  const [policyRate, macros] = await Promise.all([
    getPolicyRateCard(),
    getMacroCards(),
  ]);
  const fredSource =
    policyRate.source === "fred" && macros.every((macro) => macro.source === "fred")
      ? "live"
      : "unavailable";

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <section className="border-b border-slate-800 pb-8">
          <div>
            <p className="text-sm font-medium text-cyan-300">
              Home dashboard - Macroeconomics
            </p>
            <h2 className="mt-3 max-w-3xl text-4xl font-semibold text-slate-50">
              Macro signals grouped by what they explain.
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
              Tracks employment, rates, inflation, purchasing power, sentiment, and credit stress.
              Nonfarm Payrolls is shown as the monthly change in jobs because that is the market
              headline NFP signal. Comparable Investing.com consensus forecasts are shown as red
              dashed lines.
            </p>
          </div>
          <DataSourceStatus
            fred={fredSource}
            fmp="not-used"
            missingFredKey={!hasFredApiKey()}
          />
        </section>

        <PolicyRatePanel policyRate={policyRate} />

        <section className="pb-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-50">Macro Indicators</h2>
              <p className="mt-1 text-sm text-slate-400">
                FRED series are grouped so each chart has a clear macro role.
              </p>
            </div>
          </div>
          <div className="space-y-8">
            {MACRO_CATEGORIES.map((category) => {
              const categoryMacros = macros.filter((macro) => macro.categoryId === category.id);

              if (categoryMacros.length === 0) {
                return null;
              }

              return (
                <section key={category.id}>
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-slate-50">{category.name}</h3>
                    <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-400">
                      {category.descriptionKo}
                    </p>
                  </div>
                  <PeriodCardGrid
                    columnsClassName="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
                    periodKeys={
                      category.id === "labor" || category.id === "inflation"
                        ? [...longCyclePeriodKeys]
                        : undefined
                    }
                    items={categoryMacros.map((macro) => ({
                      id: macro.id,
                      title: macro.name,
                      subtitle: `${macro.id}${macro.latestDate ? ` · ${macro.latestDate}` : ""}`,
                      latest: macro.latest,
                      latestSuffix: latestSuffix(macro),
                      latestDecimals: decimals(macro),
                      changes: macro.changes,
                      changeSuffix: changeSuffix(macro),
                      changeDecimals: decimals(macro),
                      series: macro.series,
                      forecastSeries: macro.forecast?.series,
                      chartType: macro.chartType,
                      explanation: macro.explanationKo,
                      source: macro.source,
                      chartColor: macroChartColors[category.id],
                      guideHref: macroGuideLinks[macro.id],
                    }))}
                  />
                </section>
              );
            })}
          </div>
        </section>
        <AdSenseAd slot="0000000000" format="auto" responsive />
      </main>
    </>
  );
}
