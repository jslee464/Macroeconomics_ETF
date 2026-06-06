"use client";

import dynamic from "next/dynamic";
import type { TimeSeriesPoint } from "@/lib/calculations";

type SparklineProps = {
  data: TimeSeriesPoint[];
  forecastData?: TimeSeriesPoint[];
  color?: string;
  days?: number;
  chartType?: "linear" | "stepAfter";
};

const SparklineChart = dynamic(
  () => import("./SparklineChart").then((module) => module.SparklineChart),
  {
    ssr: false,
    loading: () => <div className="h-16 w-full" />,
  },
);

export function Sparkline(props: SparklineProps) {
  return <SparklineChart {...props} />;
}
