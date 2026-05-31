import { getEtfCards } from "@/lib/etf";

export async function GET() {
  const etfs = await getEtfCards();
  const spyOneMonth = etfs.find((etf) => etf.symbol === "SPY")?.returns.oneMonth ?? null;

  return Response.json({
    rows: etfs.map((etf) => ({
      symbol: etf.symbol,
      name: etf.name,
      fiveDay: etf.returns.fiveDay,
      oneMonth: etf.returns.oneMonth,
      threeMonth: etf.returns.threeMonth,
      spyRelativeOneMonth:
        etf.returns.oneMonth == null || spyOneMonth == null
          ? null
          : etf.returns.oneMonth - spyOneMonth,
    })),
  });
}
