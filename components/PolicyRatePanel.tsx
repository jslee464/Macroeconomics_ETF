"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { formatNumber, PERIODS, type PeriodKey } from "@/lib/calculations";
import type { PolicyRateCard } from "@/lib/fred";

const PolicyRateChart = dynamic(
  () => import("./PolicyRateChart").then((module) => module.PolicyRateChart),
  {
    ssr: false,
    loading: () => <div className="h-72 w-full" />,
  },
);

type PolicyRatePanelProps = {
  policyRate: PolicyRateCard;
};

function tone(value: number | null) {
  if (value == null) {
    return "text-slate-500";
  }

  return value >= 0 ? "text-emerald-300" : "text-rose-300";
}

export function PolicyRatePanel({ policyRate }: PolicyRatePanelProps) {
  const [period, setPeriod] = useState<PeriodKey>("oneMonth");
  const selectedPeriod = PERIODS.find((item) => item.key === period) ?? PERIODS[0];
  const selectedChange = policyRate.changes[period];

  return (
    <section className="py-8">
      <div className="rounded-lg border border-cyan-800/70 bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-semibold text-slate-50">
                미국 기준금리
              </h2>
              <span className="rounded-md bg-slate-800 px-2 py-1 text-[11px] font-medium uppercase text-slate-300">
                {policyRate.source}
              </span>
              <span className="text-xs text-slate-500">
                {policyRate.id}
                {policyRate.latestDate ? ` · ${policyRate.latestDate}` : ""}
              </span>
            </div>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
              {policyRate.explanationKo}
            </p>
          </div>
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="mr-2 text-sm font-medium text-slate-300">
              Chart period
            </legend>
            {PERIODS.map((item) => (
              <label
                key={item.key}
                className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition ${
                  period === item.key
                    ? "border-cyan-400 bg-cyan-950/70 text-cyan-100"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                }`}
              >
                <input
                  type="radio"
                  name="policy-rate-period"
                  value={item.key}
                  checked={period === item.key}
                  onChange={() => setPeriod(item.key)}
                  className="h-3.5 w-3.5 accent-cyan-400"
                />
                {item.label}
              </label>
            ))}
          </fieldset>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[260px_1fr]">
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Latest rate
            </p>
            <p className="mt-3 text-4xl font-semibold text-slate-50">
              {formatNumber(policyRate.latest, "%")}
            </p>
            <div className="mt-5">
              <p className="text-xs text-slate-500">
                {selectedPeriod.label} change
              </p>
              <p className={`mt-1 text-lg font-semibold ${tone(selectedChange)}`}>
                {formatNumber(selectedChange, " bp")}
              </p>
            </div>
          </div>
          <PolicyRateChart data={policyRate.series} days={selectedPeriod.days} />
        </div>
      </div>
    </section>
  );
}
