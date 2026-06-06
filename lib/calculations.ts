export type TimeSeriesPoint = {
  date: string;
  value: number | null;
};

export type ChangeSet = {
  oneWeek: number | null;
  oneMonth: number | null;
  threeMonth: number | null;
  oneYear: number | null;
  fiveYear: number | null;
};

export type PeriodKey = keyof ChangeSet;

export const PERIODS: { key: PeriodKey; label: string; days: number }[] = [
  { key: "oneWeek", label: "1W", days: 7 },
  { key: "oneMonth", label: "1M", days: 30 },
  { key: "threeMonth", label: "3M", days: 90 },
  { key: "oneYear", label: "1Y", days: 365 },
  { key: "fiveYear", label: "5Y", days: 365 * 5 },
];

export function compactSeries(points: TimeSeriesPoint[]): TimeSeriesPoint[] {
  return points
    .filter((point) => Number.isFinite(point.value))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function latestPoint(points: TimeSeriesPoint[]): TimeSeriesPoint | null {
  const series = compactSeries(points);
  return series.at(-1) ?? null;
}

export function pointDaysAgo(
  points: TimeSeriesPoint[],
  daysAgo: number,
): TimeSeriesPoint | null {
  const latest = latestPoint(points);

  if (!latest) {
    return null;
  }

  const target = new Date(latest.date);
  target.setDate(target.getDate() - daysAgo);
  const targetDate = target.toISOString().slice(0, 10);
  const series = compactSeries(points);

  return (
    [...series].reverse().find((point) => point.date <= targetDate) ??
    series[0] ??
    null
  );
}

export function absoluteChange(
  points: TimeSeriesPoint[],
  daysAgo: number,
): number | null {
  const latest = latestPoint(points);
  const previous = pointDaysAgo(points, daysAgo);

  if (latest?.value == null || previous?.value == null) {
    return null;
  }

  return latest.value - previous.value;
}

export function percentChange(
  points: TimeSeriesPoint[],
  daysAgo: number,
): number | null {
  const latest = latestPoint(points);
  const previous = pointDaysAgo(points, daysAgo);

  if (
    latest?.value == null ||
    previous?.value == null ||
    previous.value === 0
  ) {
    return null;
  }

  return ((latest.value - previous.value) / previous.value) * 100;
}

export function changes(points: TimeSeriesPoint[], asBasisPoints = false): ChangeSet {
  const multiplier = asBasisPoints ? 100 : 1;

  return PERIODS.reduce((result, period) => {
    const value = absoluteChange(points, period.days);

    return {
      ...result,
      [period.key]: value == null ? null : value * multiplier,
    };
  }, {} as ChangeSet);
}

export function returns(points: TimeSeriesPoint[]): ChangeSet & { fiveDay: number | null } {
  const periodReturns = PERIODS.reduce((result, period) => {
    return {
      ...result,
      [period.key]: percentChange(points, period.days),
    };
  }, {} as ChangeSet);

  return {
    fiveDay: percentChange(points, 7),
    ...periodReturns,
  };
}

export function formatNumber(value: number | null, suffix = "", decimals = 2) {
  if (value == null || !Number.isFinite(value)) {
    return "N/A";
  }

  return `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(value)}${suffix}`;
}
