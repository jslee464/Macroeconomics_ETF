import {
  changes,
  latestPoint,
  type ChangeSet,
  type TimeSeriesPoint,
} from "./calculations";

export type MacroIndicatorId =
  | "DGS10"
  | "DGS2"
  | "T10Y2Y"
  | "CPIAUCSL"
  | "UNRATE"
  | "ICSA";

export type PolicyRateId = "DFEDTARU";

export type FredSeriesId = MacroIndicatorId | PolicyRateId;

export type MacroIndicator = {
  id: MacroIndicatorId;
  name: string;
  unit: string;
  basisPointChange: boolean;
  chartType: "linear" | "stepAfter";
  explanationKo: string;
};

export type MacroCard = MacroIndicator & {
  latest: number | null;
  latestDate: string | null;
  changes: ChangeSet;
  series: TimeSeriesPoint[];
  source: "fred" | "unavailable";
};

export type PolicyRateCard = {
  id: PolicyRateId;
  name: string;
  unit: "%";
  latest: number | null;
  latestDate: string | null;
  changes: ChangeSet;
  series: TimeSeriesPoint[];
  source: "fred" | "unavailable";
  explanationKo: string;
};

const FRED_URL = "https://api.stlouisfed.org/fred/series/observations";
const FRED_RETRY_DELAYS_MS = [750, 1500, 3000];
const fredSeriesRequestCache = new Map<string, Promise<TimeSeriesPoint[] | null>>();

export function hasFredApiKey() {
  return Boolean(process.env.FRED_API_KEY);
}

function logFred(message: string, details?: Record<string, unknown>) {
  console.log(`[FRED] ${message}`, details ?? "");
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const MACRO_INDICATORS: MacroIndicator[] = [
  {
    id: "DGS10",
    name: "10Y Treasury Yield",
    unit: "%",
    basisPointChange: true,
    chartType: "linear",
    explanationKo: "미국 10년 국채금리로 장기 성장률, 인플레이션 기대, 할인율을 반영합니다.",
  },
  {
    id: "DGS2",
    name: "2Y Treasury Yield",
    unit: "%",
    basisPointChange: true,
    chartType: "linear",
    explanationKo: "미국 2년 국채금리로 연준 기준금리 경로에 민감하게 반응합니다.",
  },
  {
    id: "T10Y2Y",
    name: "10Y-2Y Spread",
    unit: "%",
    basisPointChange: true,
    chartType: "linear",
    explanationKo: "장단기 금리차로 경기침체 우려와 수익률곡선 기울기를 보여줍니다.",
  },
  {
    id: "CPIAUCSL",
    name: "CPI",
    unit: "index",
    basisPointChange: false,
    chartType: "stepAfter",
    explanationKo: "소비자물가지수로 인플레이션 압력과 실질 구매력 변화를 나타냅니다.",
  },
  {
    id: "UNRATE",
    name: "Unemployment Rate",
    unit: "%",
    basisPointChange: false,
    chartType: "stepAfter",
    explanationKo: "실업률은 노동시장 냉각 또는 과열 여부를 판단하는 핵심 지표입니다.",
  },
  {
    id: "ICSA",
    name: "Initial Jobless Claims",
    unit: "claims",
    basisPointChange: false,
    chartType: "stepAfter",
    explanationKo: "신규 실업수당 청구건수로 노동시장 약화를 빠르게 포착합니다.",
  },
];

type FredObservation = {
  date: string;
  value: string;
};

function observationStartDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 6);
  return date.toISOString().slice(0, 10);
}

async function fetchFredSeries(id: FredSeriesId): Promise<TimeSeriesPoint[] | null> {
  const apiKey = process.env.FRED_API_KEY;

  logFred("FRED_API_KEY exists", { exists: Boolean(apiKey), seriesId: id });

  if (!apiKey) {
    logFred("FRED data unavailable because FRED_API_KEY is missing", {
      seriesId: id,
    });
    return null;
  }

  const cacheKey = `${id}:${observationStartDate()}`;
  const cachedRequest = fredSeriesRequestCache.get(cacheKey);

  if (cachedRequest) {
    logFred("Reusing in-flight or cached FRED request", { seriesId: id });
    return cachedRequest;
  }

  const request = fetchFredSeriesFromApi(id, apiKey).then((series) => {
    if (!series) {
      fredSeriesRequestCache.delete(cacheKey);
    }

    return series;
  });
  fredSeriesRequestCache.set(cacheKey, request);

  return request;
}

async function fetchFredSeriesFromApi(
  id: FredSeriesId,
  apiKey: string,
): Promise<TimeSeriesPoint[] | null> {
  const params = new URLSearchParams({
    series_id: id,
    api_key: apiKey,
    file_type: "json",
    observation_start: observationStartDate(),
    sort_order: "asc",
  });

  try {
    const endpoint = `${FRED_URL}?${params}`;
    const sanitizedEndpoint = `${FRED_URL}?series_id=${id}&api_key=***&file_type=json&observation_start=${params.get(
      "observation_start",
    )}&sort_order=asc`;

    for (let attempt = 0; attempt <= FRED_RETRY_DELAYS_MS.length; attempt += 1) {
      logFred("Calling API endpoint", {
        endpoint: sanitizedEndpoint,
        attempt: attempt + 1,
      });

      const response = await fetch(endpoint, {
        next: { revalidate: 60 * 60 * 6 },
      });

      if (response.status === 429 && attempt < FRED_RETRY_DELAYS_MS.length) {
        const delay = FRED_RETRY_DELAYS_MS[attempt];
        logFred("FRED rate limited request; retrying before marking unavailable", {
          seriesId: id,
          status: response.status,
          retryInMs: delay,
        });
        await sleep(delay);
        continue;
      }

      if (!response.ok) {
        logFred("FRED data unavailable because response was not OK", {
          seriesId: id,
          status: response.status,
        });
        return null;
      }

      const payload = (await response.json()) as {
        observations?: FredObservation[];
      };

      const series =
        payload.observations?.map((observation) => ({
          date: observation.date,
          value:
            observation.value === "."
              ? null
              : Number.parseFloat(observation.value),
        })) ?? null;

      logFred(series ? "Response came from FRED live" : "FRED data unavailable because payload was empty", {
        seriesId: id,
        points: series?.length ?? 0,
      });

      return series;
    }

    return null;
  } catch {
    logFred("FRED data unavailable because request failed", {
      seriesId: id,
    });
    return null;
  }
}

export async function getMacroCards(): Promise<MacroCard[]> {
  return Promise.all(
    MACRO_INDICATORS.map(async (indicator) => {
      const liveSeries = await fetchFredSeries(indicator.id);
      const series = liveSeries ?? [];
      logFred(liveSeries ? "Macro card source: FRED live" : "Macro card source: unavailable", {
        seriesId: indicator.id,
      });
      const latest = latestPoint(series);

      return {
        ...indicator,
        latest: latest?.value ?? null,
        latestDate: latest?.date ?? null,
        changes: changes(series, indicator.basisPointChange),
        series,
        source: liveSeries ? "fred" : "unavailable",
      };
    }),
  );
}

export async function getPolicyRateCard(): Promise<PolicyRateCard> {
  const liveSeries = await fetchFredSeries("DFEDTARU");
  const series = liveSeries ?? [];
  logFred(liveSeries ? "Policy rate source: FRED live" : "Policy rate source: unavailable", {
    seriesId: "DFEDTARU",
  });
  const latest = latestPoint(series);

  return {
    id: "DFEDTARU",
    name: "Federal Funds Target Range Upper Limit",
    unit: "%",
    latest: latest?.value ?? null,
    latestDate: latest?.date ?? null,
    changes: changes(series, true),
    series,
    source: liveSeries ? "fred" : "unavailable",
    explanationKo:
      "미국 기준금리 목표범위의 상단값입니다. FOMC 결정 전까지는 같은 수준으로 유지되고, 결정일에 계단식으로 바뀝니다.",
  };
}
