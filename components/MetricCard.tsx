import Link from "next/link";
import { formatNumber, type TimeSeriesPoint } from "@/lib/calculations";
import { Sparkline } from "./Sparkline";

type MetricCardProps = {
  title: string;
  subtitle: string;
  latest: number | null;
  latestSuffix?: string;
  latestDecimals?: number;
  oneMonth: number | null;
  threeMonth: number | null;
  oneMonthLabel?: string;
  threeMonthLabel?: string;
  changeSuffix: string;
  changeDecimals?: number;
  series: TimeSeriesPoint[];
  forecastSeries?: TimeSeriesPoint[];
  chartDays?: number;
  chartType?: "linear" | "stepAfter";
  explanation?: string;
  source?: string;
  chartColor?: string;
  guideHref?: string;
};

function tone(value: number | null) {
  if (value == null) {
    return "text-slate-500";
  }

  return value >= 0 ? "text-emerald-300" : "text-rose-300";
}

export function MetricCard({
  title,
  subtitle,
  latest,
  latestSuffix = "",
  latestDecimals = 2,
  oneMonth,
  threeMonth,
  oneMonthLabel = "1M change",
  threeMonthLabel = "3M change",
  changeSuffix,
  changeDecimals = 2,
  series,
  forecastSeries = [],
  chartDays,
  chartType,
  explanation,
  source,
  chartColor,
  guideHref,
}: MetricCardProps) {
  return (
    <article className="rounded-lg border border-slate-800 bg-slate-900 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-50">
            {guideHref ? (
              <Link href={guideHref} className="transition hover:text-cyan-300">
                {title}
              </Link>
            ) : (
              title
            )}
          </h2>
          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>
        {source ? (
          <span className="rounded-md bg-slate-800 px-2 py-1 text-[11px] font-medium uppercase text-slate-300">
            {source}
          </span>
        ) : null}
      </div>
      <div className="mt-5 text-3xl font-semibold text-slate-50">
        {formatNumber(latest, latestSuffix, latestDecimals)}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-slate-500">{oneMonthLabel}</p>
          <p className={`mt-1 font-semibold ${tone(oneMonth)}`}>
            {formatNumber(oneMonth, changeSuffix, changeDecimals)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">{threeMonthLabel}</p>
          <p className={`mt-1 font-semibold ${tone(threeMonth)}`}>
            {formatNumber(threeMonth, changeSuffix, changeDecimals)}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <Sparkline
          data={series}
          forecastData={forecastSeries}
          color={chartColor}
          days={chartDays}
          chartType={chartType}
        />
      </div>
      {forecastSeries.length > 0 ? (
        <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
          <span className="h-0 w-5 border-t-2 border-dashed border-rose-400" />
          Investing.com consensus forecast
        </div>
      ) : null}
      {explanation ? (
        <p className="mt-4 whitespace-pre-line border-t border-slate-800 pt-3 text-sm leading-6 text-slate-300">
          {explanation}
        </p>
      ) : null}
    </article>
  );
}
