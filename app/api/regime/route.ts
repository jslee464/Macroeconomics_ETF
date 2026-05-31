import { getEtfCards } from "@/lib/etf";
import { getMacroCards } from "@/lib/fred";
import { interpretRegime } from "@/lib/regime";

export async function GET() {
  const [macros, etfs] = await Promise.all([getMacroCards(), getEtfCards()]);

  return Response.json(interpretRegime(macros, etfs));
}
