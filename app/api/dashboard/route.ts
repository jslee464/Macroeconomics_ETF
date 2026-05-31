import { getEtfCards, hasFmpApiKey } from "@/lib/etf";
import { getMacroCards, getPolicyRateCard, hasFredApiKey } from "@/lib/fred";
import { interpretRegime } from "@/lib/regime";

export async function GET() {
  const [policyRate, macros, etfs] = await Promise.all([
    getPolicyRateCard(),
    getMacroCards(),
    getEtfCards(),
  ]);
  const fredUnavailable =
    policyRate.source === "unavailable" ||
    macros.some((macro) => macro.source === "unavailable");
  const fmpUnavailable = etfs.some((etf) => etf.source === "unavailable");
  const usesYahoo = etfs.some((etf) => etf.source === "yahoo");
  const usesFmp = etfs.some((etf) => etf.source === "fmp");

  return Response.json({
    dataSources: {
      fred: fredUnavailable ? "FRED unavailable" : "FRED live",
      fmp: fmpUnavailable
        ? "ETF data unavailable"
        : usesFmp && usesYahoo
          ? "FMP/Yahoo live"
          : usesYahoo
            ? "Yahoo Finance live"
            : "FMP live",
      fredApiKeyExists: hasFredApiKey(),
      fmpApiKeyExists: hasFmpApiKey(),
    },
    policyRate,
    macros,
    etfs,
    regime: interpretRegime(macros, etfs),
  });
}
