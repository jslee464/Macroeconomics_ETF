import { InfoPage } from "@/components/InfoPage";

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="About"
      title="이 사이트는 무엇인가요?"
      description="macro-sector-dashboard는 주식 투자자가 거시경제 환경과 섹터 ETF 흐름을 함께 확인할 수 있도록 만든 교육용 대시보드입니다."
      sections={[
        {
          title: "목적",
          body: [
            "금리, 물가, 고용, 섹터 ETF 움직임을 한 화면에서 비교해 시장 환경을 빠르게 파악하는 것이 목적입니다.",
            "FRED, FMP, Yahoo Finance 데이터를 사용하며, API 접근이 실패하면 합성 데이터를 만들지 않고 unavailable 상태로 표시합니다.",
          ],
        },
        {
          title: "제공하는 화면",
          body: [
            "메인 대시보드는 미국 기준금리와 주요 거시경제 지표를 보여줍니다.",
            "ETF 페이지는 SPY, QQQ, IWM, SMH, XLV, XBI, XLF, ITA의 기간별 성과와 설명을 제공합니다.",
            "Sector Heatmap과 Regime 페이지는 섹터 상대강도와 규칙 기반 시장 해석을 보조합니다.",
          ],
        },
      ]}
    />
  );
}
