import { getEtfCards, hasFmpApiKey } from "@/lib/etf";

export async function GET() {
  const etfs = await getEtfCards();
  const unavailable = etfs.some((etf) => etf.source === "unavailable");
  const usesYahoo = etfs.some((etf) => etf.source === "yahoo");
  const usesFmp = etfs.some((etf) => etf.source === "fmp");

  return Response.json({
    dataSource: unavailable
      ? "ETF data unavailable"
      : usesFmp && usesYahoo
        ? "FMP/Yahoo live"
        : usesYahoo
          ? "Yahoo Finance live"
          : "FMP live",
    fmpApiKeyExists: hasFmpApiKey(),
    etfs,
  });
}
