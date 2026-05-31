import { Nav } from "@/components/Nav";
import { getEtfCards } from "@/lib/etf";
import { getMacroCards } from "@/lib/fred";
import { interpretRegime } from "@/lib/regime";

export const dynamic = "force-dynamic";

const rules = [
  "10Y down + QQQ up + XBI up = Rate Relief Risk-On",
  "10Y up + QQQ down + XBI down = Higher-for-Longer Pressure",
  "XLV up + IWM down = Defensive Rotation",
  "IWM up + XBI up = Broad Risk-On",
  "Otherwise = Mixed / Transition",
];

export default async function RegimePage() {
  const [macros, etfs] = await Promise.all([getMacroCards(), getEtfCards()]);
  const regime = interpretRegime(macros, etfs);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl px-5 py-8 lg:px-8">
        <section className="rounded-lg border border-cyan-700/50 bg-cyan-950/30 p-6">
          <p className="text-sm uppercase tracking-[0.22em] text-cyan-300">Rule-based interpretation</p>
          <h2 className="mt-4 text-4xl font-semibold text-slate-50">{regime.label}</h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-200">
            {regime.descriptionKo}
          </p>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
            <h3 className="text-lg font-semibold text-slate-50">Active Inputs</h3>
            <div className="mt-4 space-y-3">
              {regime.signals.map((signal) => (
                <div key={signal} className="rounded-md bg-slate-950 px-4 py-3 text-sm text-slate-200">
                  {signal}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
            <h3 className="text-lg font-semibold text-slate-50">Rules</h3>
            <div className="mt-4 space-y-3">
              {rules.map((rule) => (
                <div key={rule} className="rounded-md border border-slate-800 px-4 py-3 text-sm text-slate-300">
                  {rule}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
