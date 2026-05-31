import { Nav } from "@/components/Nav";
import { formatNumber } from "@/lib/calculations";
import { getEtfCards } from "@/lib/etf";

export const dynamic = "force-dynamic";

function valueClass(value: number | null) {
  if (value == null) {
    return "text-slate-500";
  }

  return value >= 0
    ? "bg-emerald-950/70 text-emerald-200"
    : "bg-rose-950/70 text-rose-200";
}

export default async function SectorHeatmapPage() {
  const etfs = await getEtfCards();
  const spyOneMonth = etfs.find((etf) => etf.symbol === "SPY")?.returns.oneMonth ?? null;

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <section>
          <p className="text-sm font-medium text-cyan-300">ETF relative strength</p>
          <h2 className="mt-3 text-3xl font-semibold text-slate-50">Sector Heatmap</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
            Positive returns are green and negative returns are red. SPY-relative 1M return is the ETF one-month return minus SPY one-month return.
          </p>
        </section>

        <div className="mt-8 overflow-hidden rounded-lg border border-slate-800">
          <table className="w-full border-collapse bg-slate-900 text-left text-sm">
            <thead className="bg-slate-950 text-xs uppercase tracking-[0.16em] text-slate-400">
              <tr>
                <th className="px-4 py-3">ETF</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3 text-right">5D</th>
                <th className="px-4 py-3 text-right">1M</th>
                <th className="px-4 py-3 text-right">3M</th>
                <th className="px-4 py-3 text-right">SPY-relative 1M</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {etfs.map((etf) => {
                const relative =
                  etf.returns.oneMonth == null || spyOneMonth == null
                    ? null
                    : etf.returns.oneMonth - spyOneMonth;

                return (
                  <tr key={etf.symbol}>
                    <td className="px-4 py-4 font-semibold text-slate-50">{etf.symbol}</td>
                    <td className="px-4 py-4 text-slate-300">{etf.name}</td>
                    <td className="px-4 py-4 text-right">
                      <span className={`inline-block min-w-20 rounded-md px-3 py-1 font-semibold ${valueClass(etf.returns.fiveDay)}`}>
                        {formatNumber(etf.returns.fiveDay, "%")}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className={`inline-block min-w-20 rounded-md px-3 py-1 font-semibold ${valueClass(etf.returns.oneMonth)}`}>
                        {formatNumber(etf.returns.oneMonth, "%")}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className={`inline-block min-w-20 rounded-md px-3 py-1 font-semibold ${valueClass(etf.returns.threeMonth)}`}>
                        {formatNumber(etf.returns.threeMonth, "%")}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className={`inline-block min-w-20 rounded-md px-3 py-1 font-semibold ${valueClass(relative)}`}>
                        {formatNumber(relative, "%")}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
