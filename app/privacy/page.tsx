import { InfoPage } from "@/components/InfoPage";

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Privacy"
      title="개인정보처리방침"
      description="이 대시보드는 현재 사용자 계정, 이름, 이메일, 결제정보 등 개인을 식별할 수 있는 정보를 수집하지 않습니다."
      sections={[
        {
          title: "수집하는 정보",
          body: [
            "현재 앱 자체는 별도의 로그인, 회원가입, 댓글, 결제 기능을 제공하지 않습니다.",
            "서버 로그에는 API 호출 성공 여부, 데이터 소스 상태, HTTP 상태 코드 같은 운영 정보가 남을 수 있습니다. API 키 값은 로그에 출력하지 않도록 마스킹합니다.",
          ],
        },
        {
          title: "외부 데이터 제공자",
          body: [
            "거시경제 데이터는 FRED API를 사용합니다.",
            "ETF 가격 데이터는 FMP를 먼저 시도하고, 실패 시 Yahoo Finance 공개 chart endpoint를 보조 데이터 소스로 사용할 수 있습니다.",
          ],
        },
        {
          title: "환경변수",
          body: [
            "FRED_API_KEY와 FMP_API_KEY는 서버 전용 환경변수로 사용하며 브라우저에 노출하지 않습니다.",
            "NEXT_PUBLIC_ 접두사를 사용하지 않기 때문에 클라이언트 번들에 포함되지 않습니다.",
          ],
        },
      ]}
    />
  );
}
