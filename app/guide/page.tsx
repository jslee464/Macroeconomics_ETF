import Link from "next/link";
import { Nav } from "@/components/Nav";
import { guides } from "@/lib/guides";

export default function GuidePage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl px-5 py-10 lg:px-8">
        <section className="border-b border-slate-800 pb-8">
          <p className="text-sm font-medium text-cyan-300">Guide</p>
          <h2 className="mt-3 text-4xl font-semibold text-slate-50">
            거시지표와 ETF 해석 가이드
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
            대시보드의 지표를 해석할 때 참고할 수 있는 교육용 글입니다.
            모든 내용은 투자 권유가 아니라 학습 목적입니다.
          </p>
        </section>
        <section className="grid gap-4 py-8 md:grid-cols-2">
          {guides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guide/${guide.slug}`}
              className="rounded-lg border border-slate-800 bg-slate-900 p-5 transition hover:border-cyan-500"
            >
              <h3 className="text-lg font-semibold text-slate-50">{guide.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {guide.description}
              </p>
            </Link>
          ))}
        </section>
      </main>
    </>
  );
}
