import { getMacroCards, getPolicyRateCard, hasFredApiKey } from "@/lib/fred";

export async function GET() {
  const [policyRate, macros] = await Promise.all([
    getPolicyRateCard(),
    getMacroCards(),
  ]);
  const unavailable =
    policyRate.source === "unavailable" ||
    macros.some((macro) => macro.source === "unavailable");

  return Response.json({
    dataSource: unavailable ? "FRED unavailable" : "FRED live",
    fredApiKeyExists: hasFredApiKey(),
    policyRate,
    macros,
  });
}
