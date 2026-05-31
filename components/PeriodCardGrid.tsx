"use client";

import { useState } from "react";
import {
  PERIODS,
  type ChangeSet,
  type PeriodKey,
  type TimeSeriesPoint,
} from "@/lib/calculations";
import { MetricCard } from "./MetricCard";

type PeriodCardItem = {
  id: string;
  title: string;
  subtitle: string;
  latest: number | null;
  latestSuffix?: string;
  latestDecimals?: number;
  changes: ChangeSet;
  changeSuffix: string;
  changeDecimals?: number;
  series: TimeSeriesPoint[];
  chartType?: "linear" | "stepAfter";
  explanation?: string;
  source?: string;
  chartColor?: string;
  guideHref?: string;
};

type PeriodCardGridProps = {
  items: PeriodCardItem[];
  columnsClassName: string;
};

export function PeriodCardGrid({ items, columnsClassName }: PeriodCardGridProps) {
  const [period, setPeriod] = useState<PeriodKey>("oneMonth");
  const selectedPeriod = PERIODS.find((item) => item.key === period) ?? PERIODS[0];
  const comparisonPeriod =
    period === "threeMonth"
      ? PERIODS.find((item) => item.key === "oneMonth") ?? PERIODS[0]
      : PERIODS.find((item) => item.key === "threeMonth") ?? PERIODS[1];

  return (
    <div>
      <fieldset className="mb-5 flex flex-wrap items-center gap-2">
        <legend className="mr-2 text-sm font-medium text-slate-300">Change period</legend>
        {PERIODS.map((item) => (
          <label
            key={item.key}
            className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition ${
              period === item.key
                ? "border-cyan-400 bg-cyan-950/70 text-cyan-100"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
            }`}
          >
            <input
              type="radio"
              name="period"
              value={item.key}
              checked={period === item.key}
              onChange={() => setPeriod(item.key)}
              className="h-3.5 w-3.5 accent-cyan-400"
            />
            {item.label}
          </label>
        ))}
      </fieldset>
      <div className={columnsClassName}>
        {items.map((item) => (
          <MetricCard
            key={item.id}
            title={item.title}
            subtitle={item.subtitle}
            latest={item.latest}
            latestSuffix={item.latestSuffix}
            latestDecimals={item.latestDecimals}
            oneMonth={item.changes[period]}
            threeMonth={item.changes[comparisonPeriod.key]}
            oneMonthLabel={`${selectedPeriod.label} change`}
            threeMonthLabel={`${comparisonPeriod.label} change`}
            changeSuffix={item.changeSuffix}
            changeDecimals={item.changeDecimals}
            series={item.series}
            chartDays={selectedPeriod.days}
            chartType={item.chartType}
            explanation={item.explanation}
            source={item.source}
            chartColor={item.chartColor}
            guideHref={item.guideHref}
          />
        ))}
      </div>
    </div>
  );
}
