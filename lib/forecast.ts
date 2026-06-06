import type { TimeSeriesPoint } from "./calculations";
import type { MacroIndicatorId } from "./fred";

type ForecastConfig = {
  url: string;
  alignTo: "monthlyPeriod";
};

export type ForecastSeries = {
  series: TimeSeriesPoint[];
  source: "investing";
};

const INVESTING_FORECASTS: Partial<Record<MacroIndicatorId, ForecastConfig>> = {
  PAYEMS: {
    url: "https://www.investing.com/economic-calendar/nonfarm-payrolls-227",
    alignTo: "monthlyPeriod",
  },
  UNRATE: {
    url: "https://www.investing.com/economic-calendar/unemployment-rate-300",
    alignTo: "monthlyPeriod",
  },
};

const investingForecastCache = new Map<string, Promise<ForecastSeries | null>>();

const MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

function logForecast(message: string, details?: Record<string, unknown>) {
  console.log(`[Forecast] ${message}`, details ?? "");
}

function textFromHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x2F;/g, "/")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumericValue(raw: string) {
  const trimmed = raw.trim();
  const value = Number.parseFloat(trimmed.replace(/,/g, ""));

  if (!Number.isFinite(value)) {
    return null;
  }

  return value;
}

function monthlyPeriodDate(releaseMonth: string, releaseYear: number, periodMonth: string) {
  const releaseMonthIndex = MONTHS[releaseMonth];
  const periodMonthIndex = MONTHS[periodMonth];

  if (releaseMonthIndex == null || periodMonthIndex == null) {
    return null;
  }

  const periodYear =
    periodMonthIndex > releaseMonthIndex ? releaseYear - 1 : releaseYear;

  return new Date(Date.UTC(periodYear, periodMonthIndex, 1))
    .toISOString()
    .slice(0, 10);
}

function parseInvestingMonthlyForecasts(html: string) {
  const text = textFromHtml(html);
  const rowPattern =
    /([A-Z][a-z]{2})\s+\d{2},\s+(\d{4})\s+\(([A-Z][a-z]{2})\)\s*\d{1,2}:\d{2}\s+([+-]?\d[\d,.]*(?:\.\d+)?K?%?)\s+([+-]?\d[\d,.]*(?:\.\d+)?K?%?)/g;
  const points: TimeSeriesPoint[] = [];

  for (const match of text.matchAll(rowPattern)) {
    const [, releaseMonth, releaseYearRaw, periodMonth, , forecastRaw] = match;
    const date = monthlyPeriodDate(releaseMonth, Number(releaseYearRaw), periodMonth);
    const value = parseNumericValue(forecastRaw);

    if (date && value != null) {
      points.push({ date, value });
    }
  }

  return points
    .filter((point, index, series) => {
      return series.findIndex((item) => item.date === point.date) === index;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

async function fetchInvestingForecast(config: ForecastConfig) {
  try {
    const response = await fetch(config.url, {
      headers: {
        "User-Agent": "macro-sector-dashboard/1.0",
      },
      next: { revalidate: 60 * 60 * 6 },
    });

    if (!response.ok) {
      logForecast("Investing.com forecast unavailable because response was not OK", {
        status: response.status,
        url: config.url,
      });
      return null;
    }

    const html = await response.text();
    const series =
      config.alignTo === "monthlyPeriod"
        ? parseInvestingMonthlyForecasts(html)
        : [];

    logForecast(
      series.length > 0
        ? "Investing.com forecast parsed"
        : "Investing.com forecast unavailable because no rows were parsed",
      { points: series.length, url: config.url },
    );

    return series.length > 0 ? { series, source: "investing" as const } : null;
  } catch {
    logForecast("Investing.com forecast unavailable because request failed", {
      url: config.url,
    });
    return null;
  }
}

export async function getConsensusForecast(
  id: MacroIndicatorId,
): Promise<ForecastSeries | null> {
  const config = INVESTING_FORECASTS[id];

  if (!config) {
    return null;
  }

  const cached = investingForecastCache.get(id);

  if (cached) {
    return cached;
  }

  const request = fetchInvestingForecast(config).then((series) => {
    if (!series) {
      investingForecastCache.delete(id);
    }

    return series;
  });
  investingForecastCache.set(id, request);

  return request;
}
