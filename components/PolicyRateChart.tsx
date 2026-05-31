"use client";

import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TimeSeriesPoint } from "@/lib/calculations";

type PolicyRateChartProps = {
  data: TimeSeriesPoint[];
  days: number;
};

export function PolicyRateChart({ data, days }: PolicyRateChartProps) {
  const validData = data
    .filter((point) => point.value != null)
    .sort((a, b) => a.date.localeCompare(b.date));
  const latest = validData.at(-1);
  const startDate = latest
    ? (() => {
        const date = new Date(latest.date);
        date.setDate(date.getDate() - days);
        return date.toISOString().slice(0, 10);
      })()
    : null;
  const chartData = (startDate
    ? validData.filter((point) => point.date >= startDate)
    : validData
  ).map((point) => ({
    date: point.date,
    label: point.date.slice(0, 7),
    value: Number(point.value?.toFixed(3)),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <LineChart data={chartData} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
          <XAxis
            dataKey="label"
            minTickGap={32}
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            axisLine={{ stroke: "#1e293b" }}
            tickLine={false}
          />
          <YAxis
            width={38}
            domain={["dataMin", "dataMax"]}
            tickFormatter={(value) => `${Number(value).toFixed(1)}%`}
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ stroke: "#334155", strokeWidth: 1 }}
            formatter={(value) => [`${Number(value).toFixed(2)}%`, "Rate"]}
            labelFormatter={(label, payload) => payload?.[0]?.payload?.date ?? label}
            contentStyle={{
              background: "#020617",
              border: "1px solid #1e293b",
              borderRadius: 8,
              color: "#e2e8f0",
              fontSize: 12,
            }}
            labelStyle={{ color: "#94a3b8" }}
          />
          <Line
            type="stepAfter"
            dataKey="value"
            stroke="#22d3ee"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
