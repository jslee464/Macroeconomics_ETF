import {
  changes,
  latestPoint,
  type ChangeSet,
  type TimeSeriesPoint,
} from "./calculations";
import { getConsensusForecast, type ForecastSeries } from "./forecast";

export type MacroIndicatorId =
  | "DGS10"
  | "DGS2"
  | "T10Y2Y"
  | "CPIAUCSL"
  | "PCEPILFE"
  | "DSPIC96"
  | "PAYEMS"
  | "UNRATE"
  | "ICSA"
  | "VIXCLS"
  | "BAMLH0A0HYM2";

export type PolicyRateId = "DFEDTARU";

export type FredSeriesId = MacroIndicatorId | PolicyRateId;

export type MacroCategoryId =
  | "labor"
  | "rates"
  | "inflation"
  | "sentiment";

export type MacroCategory = {
  id: MacroCategoryId;
  name: string;
  descriptionKo: string;
};

export type MacroIndicator = {
  id: MacroIndicatorId;
  name: string;
  unit: string;
  basisPointChange: boolean;
  chartType: "linear" | "stepAfter";
  categoryId: MacroCategoryId;
  displayMode?: "level" | "periodChange";
  explanationKo: string;
};

export type MacroCard = MacroIndicator & {
  latest: number | null;
  latestDate: string | null;
  changes: ChangeSet;
  series: TimeSeriesPoint[];
  forecast: ForecastSeries | null;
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

export const MACRO_CATEGORIES: MacroCategory[] = [
  {
    id: "labor",
    name: "Employment",
    descriptionKo:
      "고용시장의 전반적인 기조를 봅니다. NFP가 핵심이고, 실업률과 신규 실업수당 청구건수는 확인용 보조 신호입니다.",
  },
  {
    id: "rates",
    name: "Rates & Fed Policy",
    descriptionKo:
      "연준 정책 기대와 국채금리 흐름입니다. 주식 밸류에이션, 성장주, 경기침체 우려에 직접 영향을 줍니다.",
  },
  {
    id: "inflation",
    name: "Inflation & Purchasing Power",
    descriptionKo:
      "물가 압력과 가계 실질 구매력입니다. 인플레이션이 높고 실질소득이 약하면 소비와 기업 마진에 부담이 됩니다.",
  },
  {
    id: "sentiment",
    name: "Market Sentiment & Credit Risk",
    descriptionKo:
      "공포, 변동성, 신용 스트레스를 봅니다. VIX와 하이일드 스프레드가 오르면 위험회피 심리가 강해진 것으로 해석합니다.",
  },
];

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
    id: "PAYEMS",
    name: "Nonfarm Payrolls (NFP)",
    unit: "K jobs",
    basisPointChange: false,
    chartType: "stepAfter",
    categoryId: "labor",
    displayMode: "periodChange",
    explanationKo:
      "비농업고용자수입니다. 노동시장 기조를 판단할 때 가장 중요한 고용 지표 중 하나이며, 화면에는 전월 대비 고용 증가폭을 천 명 단위로 표시합니다.",
  },
  {
    id: "UNRATE",
    name: "Unemployment Rate",
    unit: "%",
    basisPointChange: false,
    chartType: "stepAfter",
    categoryId: "labor",
    explanationKo: "실업률은 노동시장 냉각 또는 과열 여부를 판단하는 핵심 보조 지표입니다.",
  },
  {
    id: "ICSA",
    name: "Initial Jobless Claims",
    unit: "claims",
    basisPointChange: false,
    chartType: "stepAfter",
    categoryId: "labor",
    explanationKo:
      "신규 실업수당 청구건수는 주간 단위로 노동시장 약화를 빠르게 포착하는 보조 지표입니다. NFP보다 기조 판단의 비중은 낮게 봅니다.",
  },
  {
    id: "DGS10",
    name: "10Y Treasury Yield",
    unit: "%",
    basisPointChange: true,
    chartType: "linear",
    categoryId: "rates",
    explanationKo: "미국 10년 국채금리로 장기 성장률, 인플레이션 기대, 할인율을 반영합니다.",
  },
  {
    id: "DGS2",
    name: "2Y Treasury Yield",
    unit: "%",
    basisPointChange: true,
    chartType: "linear",
    categoryId: "rates",
    explanationKo: "미국 2년 국채금리로 연준 기준금리 경로에 민감하게 반응합니다.",
  },
  {
    id: "T10Y2Y",
    name: "10Y-2Y Spread",
    unit: "%",
    basisPointChange: true,
    chartType: "linear",
    categoryId: "rates",
    explanationKo: "장단기 금리차로 경기침체 우려와 수익률곡선 기울기를 보여줍니다.",
  },
  {
    id: "CPIAUCSL",
    name: "CPI",
    unit: "index",
    basisPointChange: false,
    chartType: "stepAfter",
    categoryId: "inflation",
    explanationKo: "소비자물가지수로 인플레이션 압력과 실질 구매력 변화를 나타냅니다.",
  },
  {
    id: "PCEPILFE",
    name: "Core PCE Price Index",
    unit: "index",
    basisPointChange: false,
    chartType: "stepAfter",
    categoryId: "inflation",
    explanationKo:
      "근원 PCE 물가지수입니다. 식품과 에너지를 제외한 물가 압력으로 연준이 특히 중요하게 보는 인플레이션 지표입니다.",
  },
  {
    id: "DSPIC96",
    name: "Real Disposable Personal Income",
    unit: "billions",
    basisPointChange: false,
    chartType: "stepAfter",
    categoryId: "inflation",
    explanationKo:
      "실질 가처분 개인소득입니다. 물가를 반영한 가계 구매력을 보여주며, 소비 여력의 방향성을 확인하는 데 사용합니다.",
  },
  {
    id: "VIXCLS",
    name: "VIX",
    unit: "index",
    basisPointChange: false,
    chartType: "linear",
    categoryId: "sentiment",
    explanationKo:
      "S&P 500 옵션에 반영된 기대 변동성입니다. 수치가 높거나 빠르게 오르면 시장의 공포와 헤지 수요가 커진 것으로 봅니다.",
  },
  {
    id: "BAMLH0A0HYM2",
    name: "High Yield Credit Spread",
    unit: "%",
    basisPointChange: true,
    chartType: "linear",
    categoryId: "sentiment",
    explanationKo:
      "미국 하이일드 채권 스프레드입니다. 상승하면 신용 스트레스와 위험회피 심리가 커진 것으로 해석합니다.",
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

function periodChangeSeries(points: TimeSeriesPoint[]): TimeSeriesPoint[] {
  const series = points
    .filter((point) => Number.isFinite(point.value))
    .sort((a, b) => a.date.localeCompare(b.date));

  return series.map((point, index) => {
    const previous = series[index - 1];

    return {
      date: point.date,
      value:
        point.value == null || previous?.value == null
          ? null
          : point.value - previous.value,
    };
  });
}

function displaySeries(indicator: MacroIndicator, points: TimeSeriesPoint[]) {
  if (indicator.displayMode === "periodChange") {
    return periodChangeSeries(points);
  }

  return points;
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
      const [liveSeries, forecast] = await Promise.all([
        fetchFredSeries(indicator.id),
        getConsensusForecast(indicator.id),
      ]);
      const series = displaySeries(indicator, liveSeries ?? []);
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
        forecast,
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
