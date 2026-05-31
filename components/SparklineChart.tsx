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

type SparklineChartProps = {
  data: TimeSeriesPoint[];
  color?: string;
  days?: number;
  chartType?: "linear" | "stepAfter";
};

export function SparklineChart({
  data,
  color = "#38bdf8",
  days,
  chartType = "linear",
}: SparklineChartProps) {
  const validData = data
    .filter((point) => point.value != null)
    .sort((a, b) => a.date.localeCompare(b.date));
  const latest = validData.at(-1);
  const startDate =
    latest && days
      ? (() => {
          const date = new Date(latest.date);
          date.setDate(date.getDate() - days);
          return date.toISOString().slice(0, 10);
        })()
      : null;
  const periodData = startDate
    ? validData.filter((point) => point.date >= startDate)
    : validData.slice(-60);
  const chartData = periodData
    .map((point) => ({
      date: point.date.slice(5),
      value: Number(point.value?.toFixed(3)),
    }));

  return (
    <div className="h-16 w-full">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <LineChart data={chartData} margin={{ top: 6, right: 0, bottom: 0, left: 0 }}>
          <XAxis dataKey="date" hide />
          <YAxis domain={["dataMin", "dataMax"]} hide />
          <Tooltip
            cursor={{ stroke: "#334155", strokeWidth: 1 }}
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
            type={chartType}
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
