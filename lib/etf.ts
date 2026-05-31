import {
  latestPoint,
  returns,
  type TimeSeriesPoint,
} from "./calculations";

export type EtfSymbol = "SPY" | "QQQ" | "IWM" | "SMH" | "XLV" | "XBI" | "XLF" | "ITA";

export type EtfCard = {
  symbol: EtfSymbol;
  name: string;
  definitionKo: string;
  featureKo: string;
  latest: number | null;
  latestDate: string | null;
  returns: {
    fiveDay: number | null;
    oneWeek: number | null;
    oneMonth: number | null;
    threeMonth: number | null;
    oneYear: number | null;
    fiveYear: number | null;
  };
  series: TimeSeriesPoint[];
  source: "fmp" | "yahoo" | "unavailable";
};

export const ETF_INFO: Record<EtfSymbol, string> = {
  SPY: "S&P 500",
  QQQ: "Nasdaq 100",
  IWM: "Russell 2000",
  SMH: "Semiconductors",
  XLV: "Health Care",
  XBI: "Biotech",
  XLF: "Financials",
  ITA: "Aerospace & Defense",
};

export const ETF_EXPLANATIONS: Record<
  EtfSymbol,
  { definitionKo: string; featureKo: string }
> = {
  SPY: {
    definitionKo: "S&P 500을 추종하는 미국 대형주 대표 ETF.",
    featureKo: "전체 미국 주식시장의 기준점이며, 다른 ETF의 상대강도를 비교하는 벤치마크로 사용.",
  },
  QQQ: {
    definitionKo: "Nasdaq-100을 추종하는 대형 성장주 중심 ETF.",
    featureKo: "빅테크, AI, 성장주 투자심리를 반영하며 금리 변화에 민감.",
  },
  IWM: {
    definitionKo: "Russell 2000을 추종하는 미국 중소형주 ETF.",
    featureKo: "시장의 risk-on 여부와 유동성, 경기회복 기대를 확인하는 데 유용.",
  },
  SMH: {
    definitionKo: "미국 상장 반도체 및 반도체 장비 기업 중심 ETF.",
    featureKo: "AI 인프라, 반도체 사이클, 데이터센터 투자 흐름을 반영.",
  },
  XLV: {
    definitionKo: "S&P 500 내 헬스케어 섹터를 추종하는 ETF.",
    featureKo: "제약, 의료기기, 보험, 바이오를 포함하며 방어적 성격이 강함.",
  },
  XBI: {
    definitionKo: "미국 바이오테크 기업 중심의 바이오 ETF.",
    featureKo: "소형·중형 바이오 비중이 높아 금리, 유동성, 임상 이벤트에 민감.",
  },
  XLF: {
    definitionKo: "S&P 500 내 금융 섹터를 추종하는 ETF.",
    featureKo: "은행, 보험, 금융서비스를 포함하며 금리 구조와 신용환경에 민감.",
  },
  ITA: {
    definitionKo: "미국 항공우주·방산 기업 중심 ETF.",
    featureKo: "국방예산, 지정학 리스크, 방산 수주 흐름을 반영.",
  },
};

export const ETF_SYMBOLS = Object.keys(ETF_INFO) as EtfSymbol[];
const fmpSeriesRequestCache = new Map<string, Promise<TimeSeriesPoint[] | null>>();
const yahooSeriesRequestCache = new Map<string, Promise<TimeSeriesPoint[] | null>>();

export function hasFmpApiKey() {
  return Boolean(process.env.FMP_API_KEY);
}

function logFmp(message: string, details?: Record<string, unknown>) {
  console.log(`[FMP] ${message}`, details ?? "");
}

function logYahoo(message: string, details?: Record<string, unknown>) {
  console.log(`[Yahoo] ${message}`, details ?? "");
}

type FmpHistoricalPoint = {
  date: string;
  close?: number;
  adjClose?: number;
};

type YahooChartResult = {
  timestamp?: number[];
  indicators?: {
    quote?: { close?: Array<number | null> }[];
    adjclose?: { adjclose?: Array<number | null> }[];
  };
};

type YahooChartPayload = {
  chart?: {
    result?: YahooChartResult[];
    error?: unknown;
  };
};

function historicalStartDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 6);
  return date.toISOString().slice(0, 10);
}

function historicalEndDate() {
  return new Date().toISOString().slice(0, 10);
}

function parseFmpHistoricalPayload(payload: unknown): TimeSeriesPoint[] | null {
  const rows = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as { historical?: unknown }).historical)
      ? (payload as { historical: unknown[] }).historical
      : null;

  if (!rows) {
    return null;
  }

  return rows
    .map((point) => {
      const row = point as FmpHistoricalPoint;

      return {
        date: row.date,
        value: row.adjClose ?? row.close ?? null,
      };
    })
    .filter((point) => point.date)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function parseYahooHistoricalPayload(payload: YahooChartPayload): TimeSeriesPoint[] | null {
  const result = payload.chart?.result?.[0];
  const timestamps = result?.timestamp;
  const closes =
    result?.indicators?.adjclose?.[0]?.adjclose ??
    result?.indicators?.quote?.[0]?.close;

  if (!timestamps || !closes) {
    return null;
  }

  return timestamps
    .map((timestamp, index) => {
      const value = closes[index];

      return {
        date: new Date(timestamp * 1000).toISOString().slice(0, 10),
        value: value == null ? null : value,
      };
    })
    .filter((point) => point.value != null)
    .sort((a, b) => a.date.localeCompare(b.date));
}

async function fetchFmpSeries(symbol: EtfSymbol): Promise<TimeSeriesPoint[] | null> {
  const apiKey = process.env.FMP_API_KEY;

  logFmp("FMP_API_KEY exists", { exists: Boolean(apiKey), symbol });

  if (!apiKey) {
    logFmp("FMP data unavailable because FMP_API_KEY is missing", { symbol });
    return null;
  }

  const cacheKey = `${symbol}:${historicalStartDate()}:${historicalEndDate()}`;
  const cachedRequest = fmpSeriesRequestCache.get(cacheKey);

  if (cachedRequest) {
    logFmp("Reusing in-flight or cached FMP request", { symbol });
    return cachedRequest;
  }

  const request = fetchFmpSeriesFromApi(symbol, apiKey).then((series) => {
    if (!series) {
      fmpSeriesRequestCache.delete(cacheKey);
    }

    return series;
  });
  fmpSeriesRequestCache.set(cacheKey, request);

  return request;
}

async function fetchFmpSeriesFromApi(
  symbol: EtfSymbol,
  apiKey: string,
): Promise<TimeSeriesPoint[] | null> {
  try {
    const params = new URLSearchParams({
      symbol,
      from: historicalStartDate(),
      to: historicalEndDate(),
      apikey: apiKey,
    });
    const endpoint = `https://financialmodelingprep.com/stable/historical-price-eod/full?${params}`;
    logFmp("Calling API endpoint", {
      endpoint: `https://financialmodelingprep.com/stable/historical-price-eod/full?symbol=${symbol}&from=${params.get(
        "from",
      )}&to=${params.get("to")}&apikey=***`,
    });

    const response = await fetch(endpoint, { next: { revalidate: 60 * 30 } });

    if (!response.ok) {
      logFmp("FMP data unavailable because response was not OK", {
        symbol,
        status: response.status,
      });
      return null;
    }

    const payload = await response.json();
    const series = parseFmpHistoricalPayload(payload);

    logFmp(series ? "Response came from FMP live" : "FMP data unavailable because payload was empty", {
      symbol,
      points: series?.length ?? 0,
    });

    return series;
  } catch {
    logFmp("FMP data unavailable because request failed", { symbol });
    return null;
  }
}

async function fetchYahooSeries(symbol: EtfSymbol): Promise<TimeSeriesPoint[] | null> {
  const cacheKey = `${symbol}:6y:1d`;
  const cachedRequest = yahooSeriesRequestCache.get(cacheKey);

  if (cachedRequest) {
    logYahoo("Reusing in-flight or cached Yahoo request", { symbol });
    return cachedRequest;
  }

  const request = fetchYahooSeriesFromApi(symbol).then((series) => {
    if (!series) {
      yahooSeriesRequestCache.delete(cacheKey);
    }

    return series;
  });
  yahooSeriesRequestCache.set(cacheKey, request);

  return request;
}

async function fetchYahooSeriesFromApi(symbol: EtfSymbol): Promise<TimeSeriesPoint[] | null> {
  const params = new URLSearchParams({
    range: "6y",
    interval: "1d",
    events: "history",
  });
  const endpoint = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?${params}`;

  try {
    logYahoo("Calling API endpoint", { endpoint });

    const response = await fetch(endpoint, {
      next: { revalidate: 60 * 30 },
      headers: {
        "User-Agent": "macro-sector-dashboard/1.0",
      },
    });

    if (!response.ok) {
      logYahoo("Yahoo data unavailable because response was not OK", {
        symbol,
        status: response.status,
      });
      return null;
    }

    const payload = (await response.json()) as YahooChartPayload;
    const series = parseYahooHistoricalPayload(payload);

    logYahoo(
      series
        ? "Response came from Yahoo Finance live"
        : "Yahoo data unavailable because payload was empty",
      {
        symbol,
        points: series?.length ?? 0,
      },
    );

    return series;
  } catch {
    logYahoo("Yahoo data unavailable because request failed", { symbol });
    return null;
  }
}

export async function getEtfCards(): Promise<EtfCard[]> {
  return Promise.all(
    ETF_SYMBOLS.map(async (symbol) => {
      const fmpSeries = await fetchFmpSeries(symbol);
      const yahooSeries = fmpSeries ? null : await fetchYahooSeries(symbol);
      const series = fmpSeries ?? yahooSeries ?? [];
      const source = fmpSeries ? "fmp" : yahooSeries ? "yahoo" : "unavailable";

      if (source === "fmp") {
        logFmp("ETF card source: FMP live", { symbol });
      } else if (source === "yahoo") {
        logYahoo("ETF card source: Yahoo Finance live", { symbol });
      } else {
        logFmp("ETF card source: unavailable", { symbol });
      }

      const latest = latestPoint(series);

      return {
        symbol,
        name: ETF_INFO[symbol],
        definitionKo: ETF_EXPLANATIONS[symbol].definitionKo,
        featureKo: ETF_EXPLANATIONS[symbol].featureKo,
        latest: latest?.value ?? null,
        latestDate: latest?.date ?? null,
        returns: returns(series),
        series,
        source,
      };
    }),
  );
}
