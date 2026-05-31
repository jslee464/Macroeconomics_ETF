import { Nav } from "@/components/Nav";
import { PeriodCardGrid } from "@/components/PeriodCardGrid";
import { PolicyRatePanel } from "@/components/PolicyRatePanel";
import { DataSourceStatus } from "@/components/DataSourceStatus";
import { AdSenseAd } from "@/components/AdSenseAd";
import { getMacroCards, getPolicyRateCard, hasFredApiKey } from "@/lib/fred";

export const dynamic = "force-dynamic";

const macroGuideLinks: Record<string, string> = {
  DGS10: "/guide/treasury-yield-growth-stocks",
  DGS2: "/guide/treasury-yield-growth-stocks",
  T10Y2Y: "/guide/sector-rotation",
  CPIAUCSL: "/guide/cpi-fed-rate",
  UNRATE: "/guide/sector-rotation",
  ICSA: "/guide/sector-rotation",
};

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
              Rates, inflation, and labor signals for stock investing.
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
              Uses FRED for DGS10, DGS2, T10Y2Y, CPIAUCSL, UNRATE, and ICSA.
              Missing API keys or failed requests show unavailable data instead of synthetic values.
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
              <p className="mt-1 text-sm text-slate-400">FRED series: DGS10, DGS2, T10Y2Y, CPIAUCSL, UNRATE, ICSA</p>
            </div>
          </div>
          <PeriodCardGrid
            columnsClassName="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            items={macros.map((macro) => ({
              id: macro.id,
              title: macro.name,
              subtitle: `${macro.id}${macro.latestDate ? ` · ${macro.latestDate}` : ""}`,
              latest: macro.latest,
              latestSuffix: macro.unit === "%" ? "%" : "",
              latestDecimals: macro.id === "ICSA" ? 0 : 2,
              changes: macro.changes,
              changeSuffix: macro.basisPointChange ? " bp" : macro.unit === "%" ? " pts" : "",
              changeDecimals: macro.id === "ICSA" ? 0 : 2,
              series: macro.series,
              chartType: macro.chartType,
              explanation: macro.explanationKo,
              source: macro.source,
              chartColor: "#22d3ee",
              guideHref: macroGuideLinks[macro.id],
            }))}
          />
        </section>
        <AdSenseAd slot="0000000000" format="auto" responsive />
      </main>
    </>
  );
}
