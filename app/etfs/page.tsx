import { Nav } from "@/components/Nav";
import { PeriodCardGrid } from "@/components/PeriodCardGrid";
import { DataSourceStatus } from "@/components/DataSourceStatus";
import { getEtfCards, hasFmpApiKey } from "@/lib/etf";

export const dynamic = "force-dynamic";

const etfGuideLinks: Record<string, string> = {
  SPY: "/guide/spy-qqq-iwm",
  QQQ: "/guide/spy-qqq-iwm",
  IWM: "/guide/spy-qqq-iwm",
  SMH: "/guide/smh-semiconductor",
  XLV: "/guide/xbi-vs-xlv",
  XBI: "/guide/xbi-interest-rates",
  XLF: "/guide/sector-rotation",
  ITA: "/guide/ita-defense",
};

export default async function EtfsPage() {
  const etfs = await getEtfCards();
  const sourceSet = new Set(etfs.map((etf) => etf.source));
  const fmpSource =
    sourceSet.size === 1 && sourceSet.has("fmp")
      ? "live"
      : sourceSet.size === 1 && sourceSet.has("yahoo")
        ? "yahoo"
        : sourceSet.has("unavailable")
          ? "unavailable"
          : "mixed";

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <section className="border-b border-slate-800 pb-8">
          <p className="text-sm font-medium text-cyan-300">ETFs for Industry</p>
          <h2 className="mt-3 max-w-3xl text-4xl font-semibold text-slate-50">
            Sector and industry ETF leadership.
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
            Shows SPY, QQQ, IWM, SMH, XLV, XBI, XLF, and ITA. ETF changes are percent returns
            over the selected period.
          </p>
          <DataSourceStatus
            fred="not-used"
            fmp={fmpSource}
            missingFmpKey={!hasFmpApiKey()}
          />
        </section>

        <section className="py-8">
          <PeriodCardGrid
            columnsClassName="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
            items={etfs.map((etf) => ({
              id: etf.symbol,
              title: etf.symbol,
              subtitle: `${etf.name}${etf.latestDate ? ` · ${etf.latestDate}` : ""}`,
              latest: etf.latest,
              latestDecimals: 2,
              changes: etf.returns,
              changeSuffix: "%",
              changeDecimals: 2,
              series: etf.series,
              explanation: `정의: ${etf.definitionKo}\n특징: ${etf.featureKo}`,
              source: etf.source,
              chartColor: "#a3e635",
              guideHref: etfGuideLinks[etf.symbol],
            }))}
          />
        </section>

        <section className="pb-10">
          <h2 className="text-xl font-semibold text-slate-50">ETF 설명</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {etfs.map((etf) => (
              <article key={etf.symbol} className="rounded-lg border border-slate-800 bg-slate-900 p-4">
                <h3 className="text-lg font-semibold text-slate-50">{etf.symbol}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  <span className="font-semibold text-slate-100">정의:</span> {etf.definitionKo}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  <span className="font-semibold text-slate-100">특징:</span> {etf.featureKo}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
