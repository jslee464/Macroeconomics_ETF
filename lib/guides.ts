export type GuideSlug =
  | "spy-qqq-iwm"
  | "treasury-yield-growth-stocks"
  | "cpi-fed-rate"
  | "etf-relative-strength"
  | "xbi-vs-xlv"
  | "xbi-interest-rates"
  | "smh-semiconductor"
  | "ita-defense"
  | "sector-rotation"
  | "investment-disclaimer";

export type Guide = {
  slug: GuideSlug;
  title: string;
  description: string;
  sections: {
    title: string;
    body: string[];
  }[];
};

export const guides: Guide[] = [
  {
    slug: "spy-qqq-iwm",
    title: "SPY, QQQ, IWM으로 시장 폭 읽기",
    description: "대형주, 성장주, 중소형주의 움직임을 비교해 시장 참여 범위를 해석하는 방법입니다.",
    sections: [
      {
        title: "세 ETF의 역할",
        body: [
          "SPY는 미국 대형주 전체의 기준점으로 쓰기 좋습니다. 시장 전체가 오르는지 내리는지 확인하는 출발점입니다.",
          "QQQ는 Nasdaq-100 중심 ETF로 성장주와 빅테크 심리를 강하게 반영합니다.",
          "IWM은 Russell 2000 중심 ETF로 중소형주, 유동성, 경기회복 기대를 읽는 데 유용합니다.",
        ],
      },
      {
        title: "해석 방법",
        body: [
          "SPY와 QQQ만 강하고 IWM이 약하면 상승이 대형 성장주에 집중된 상태일 수 있습니다.",
          "SPY, QQQ, IWM이 함께 강하면 위험선호가 더 넓게 퍼진 상태로 해석할 수 있습니다.",
          "IWM이 지속적으로 약하면 금리, 신용, 경기 민감도가 시장 부담으로 작용하는지 점검합니다.",
        ],
      },
    ],
  },
  {
    slug: "treasury-yield-growth-stocks",
    title: "국채금리와 성장주",
    description: "10년물과 2년물 금리가 성장주 밸류에이션에 어떤 방식으로 영향을 주는지 설명합니다.",
    sections: [
      {
        title: "금리와 할인율",
        body: [
          "성장주는 미래 현금흐름 비중이 크기 때문에 할인율 변화에 민감합니다.",
          "10년물 금리가 상승하면 미래 이익의 현재가치가 낮아지는 방향으로 작용할 수 있습니다.",
          "반대로 장기금리가 하락하면 성장주의 밸류에이션 부담이 완화되는 신호로 해석될 수 있습니다.",
        ],
      },
      {
        title: "2년물 금리의 의미",
        body: [
          "2년물 금리는 연준 정책금리 기대를 빠르게 반영합니다.",
          "2년물 금리가 급등하면 시장이 더 긴 긴축 또는 더 늦은 인하를 가격에 반영하는 경우가 많습니다.",
        ],
      },
    ],
  },
  {
    slug: "cpi-fed-rate",
    title: "CPI와 연준 기준금리",
    description: "물가 지표가 기준금리 기대와 주식시장 환경에 연결되는 기본 경로입니다.",
    sections: [
      {
        title: "CPI가 중요한 이유",
        body: [
          "CPI는 소비자 물가 흐름을 보여주는 대표 지표입니다.",
          "물가 압력이 높게 유지되면 연준이 금리를 오래 높게 유지할 가능성이 커집니다.",
          "물가 둔화가 확인되면 금리 인하 기대가 커질 수 있지만, 고용과 성장 지표도 함께 봐야 합니다.",
        ],
      },
      {
        title: "기준금리와 위험자산",
        body: [
          "기준금리가 높으면 현금과 채권의 대안 수익률이 높아져 주식 밸류에이션에 부담이 될 수 있습니다.",
          "금리 인하 기대가 커질 때는 성장주와 장기 현금흐름 자산이 상대적으로 민감하게 반응할 수 있습니다.",
        ],
      },
    ],
  },
  {
    slug: "etf-relative-strength",
    title: "ETF 상대강도 읽기",
    description: "ETF 수익률을 SPY와 비교해 섹터와 테마의 상대적 힘을 보는 방법입니다.",
    sections: [
      {
        title: "상대강도의 기본",
        body: [
          "ETF의 절대 수익률만 보면 시장 전체 방향과 섹터 고유 흐름을 구분하기 어렵습니다.",
          "SPY 대비 1개월 수익률을 비교하면 해당 ETF가 시장보다 강한지 약한지 볼 수 있습니다.",
        ],
      },
      {
        title: "해석 시 주의점",
        body: [
          "짧은 기간 상대강도는 뉴스와 포지션 조정에 크게 흔들릴 수 있습니다.",
          "5D, 1M, 3M을 함께 보면 단기 반등인지 추세 변화인지 구분하는 데 도움이 됩니다.",
        ],
      },
    ],
  },
  {
    slug: "xbi-vs-xlv",
    title: "XBI와 XLV 비교",
    description: "바이오테크와 헬스케어 방어주의 차이를 통해 위험선호와 방어적 회전을 읽습니다.",
    sections: [
      {
        title: "XBI의 성격",
        body: [
          "XBI는 바이오테크 비중이 높고 중소형 기업 노출이 큽니다.",
          "금리, 유동성, 임상 이벤트, 위험선호에 민감하게 반응할 수 있습니다.",
        ],
      },
      {
        title: "XLV의 성격",
        body: [
          "XLV는 대형 헬스케어, 제약, 의료기기, 보험 등을 포함합니다.",
          "경기 방어적 성격이 강해 시장 불확실성이 커질 때 상대적으로 견조할 수 있습니다.",
        ],
      },
    ],
  },
  {
    slug: "xbi-interest-rates",
    title: "XBI와 금리",
    description: "바이오테크 ETF가 금리와 유동성 환경에 민감한 이유를 설명합니다.",
    sections: [
      {
        title: "왜 금리에 민감한가",
        body: [
          "바이오테크 기업은 현재 이익보다 미래 가능성에 기반해 평가되는 경우가 많습니다.",
          "금리가 높아지면 미래 가치의 할인율이 올라가고 자금조달 비용도 부담이 될 수 있습니다.",
        ],
      },
      {
        title: "해석 포인트",
        body: [
          "10년물 금리가 하락하고 XBI가 강하면 유동성 개선 기대가 반영될 수 있습니다.",
          "금리가 상승하는데 XBI가 약하면 위험자산 선호가 줄어드는 신호인지 점검합니다.",
        ],
      },
    ],
  },
  {
    slug: "smh-semiconductor",
    title: "SMH와 반도체 사이클",
    description: "반도체 ETF가 AI, 데이터센터, 경기 사이클을 어떻게 반영하는지 설명합니다.",
    sections: [
      {
        title: "SMH의 의미",
        body: [
          "SMH는 미국 상장 반도체 및 반도체 장비 기업에 집중된 ETF입니다.",
          "AI 인프라, 데이터센터 투자, 메모리와 장비 사이클 같은 요인에 민감합니다.",
        ],
      },
      {
        title: "시장 해석",
        body: [
          "SMH가 SPY보다 강하면 기술 투자와 AI 관련 기대가 시장을 주도하는지 확인할 수 있습니다.",
          "SMH가 약해질 때는 성장주 전체의 피로도 또는 반도체 업황 둔화 우려를 함께 점검합니다.",
        ],
      },
    ],
  },
  {
    slug: "ita-defense",
    title: "ITA와 방산 ETF",
    description: "항공우주와 방산 ETF가 지정학, 국방예산, 경기방어 성격을 반영하는 방식입니다.",
    sections: [
      {
        title: "ITA의 구성 성격",
        body: [
          "ITA는 항공우주와 방산 관련 기업에 노출됩니다.",
          "국방예산, 지정학 리스크, 방산 수주 사이클 같은 요인의 영향을 받을 수 있습니다.",
        ],
      },
      {
        title: "해석 방법",
        body: [
          "시장 전체가 약한데 ITA가 견조하면 방어적 또는 지정학 관련 수요가 반영됐는지 확인합니다.",
          "단기 이벤트에 민감할 수 있으므로 장기 수주와 정책 흐름을 함께 보는 것이 좋습니다.",
        ],
      },
    ],
  },
  {
    slug: "sector-rotation",
    title: "섹터 로테이션",
    description: "자금이 성장, 경기민감, 방어 섹터 사이에서 이동하는 흐름을 읽는 방법입니다.",
    sections: [
      {
        title: "로테이션의 기본",
        body: [
          "섹터 로테이션은 시장 참여자가 선호하는 위험과 경기 전망이 바뀔 때 나타납니다.",
          "성장주, 중소형주, 바이오가 강하면 위험선호가 확대되는 신호일 수 있습니다.",
          "헬스케어 같은 방어 섹터가 상대적으로 강하면 불확실성 회피가 커졌는지 점검합니다.",
        ],
      },
      {
        title: "대시보드 활용",
        body: [
          "Sector Heatmap에서 5D, 1M, 3M을 함께 보면 단기 반등과 중기 추세를 비교할 수 있습니다.",
          "SPY-relative 1M은 시장 대비 강한 섹터를 찾는 보조 지표입니다.",
        ],
      },
    ],
  },
  {
    slug: "investment-disclaimer",
    title: "투자 고지 이해하기",
    description: "대시보드 정보를 사용할 때 알아야 할 한계와 책임 범위를 설명합니다.",
    sections: [
      {
        title: "교육용 정보",
        body: [
          "이 사이트는 거시경제와 ETF 흐름을 공부하기 위한 교육용 도구입니다.",
          "특정 종목, ETF, 자산의 매수 또는 매도 판단을 대신하지 않습니다.",
        ],
      },
      {
        title: "데이터 한계",
        body: [
          "외부 API의 지연, 오류, 권한 제한으로 데이터가 누락되거나 unavailable로 표시될 수 있습니다.",
          "중요한 의사결정 전에는 원천 데이터와 거래 플랫폼의 데이터를 별도로 확인해야 합니다.",
        ],
      },
    ],
  },
];

export function getGuide(slug: string) {
  return guides.find((guide) => guide.slug === slug);
}
