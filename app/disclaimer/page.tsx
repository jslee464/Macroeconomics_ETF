import { InfoPage } from "@/components/InfoPage";

export default function DisclaimerPage() {
  return (
    <InfoPage
      eyebrow="Disclaimer"
      title="투자 고지"
      description="이 사이트의 모든 정보는 교육과 리서치 보조 목적이며, 특정 증권의 매수 또는 매도 권유가 아닙니다."
      sections={[
        {
          title: "투자 조언이 아닙니다",
          body: [
            "대시보드의 지표, ETF 수익률, regime 해석은 투자 판단을 돕기 위한 참고 자료입니다.",
            "사용자는 자신의 재무상황, 투자목표, 위험감수성, 세금 영향을 고려해 독립적으로 판단해야 합니다.",
          ],
        },
        {
          title: "데이터 한계",
          body: [
            "외부 API 장애, 지연, 권한 제한, rate limit으로 인해 일부 데이터가 지연되거나 unavailable로 표시될 수 있습니다.",
            "데이터 source label을 확인하고, 중요한 의사결정 전에는 원천 데이터와 증권사 데이터를 별도로 검증해야 합니다.",
          ],
        },
        {
          title: "책임 제한",
          body: [
            "이 사이트의 정보를 사용해 발생한 투자 손실이나 기회비용에 대해 사이트 제공자는 책임을 지지 않습니다.",
            "이 문구는 법률, 세무, 투자 자문을 대체하지 않습니다.",
          ],
        },
      ]}
    />
  );
}
