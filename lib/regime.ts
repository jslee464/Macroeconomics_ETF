import type { EtfCard } from "./etf";
import type { MacroCard } from "./fred";

export type RegimeResult = {
  label: string;
  descriptionKo: string;
  signals: string[];
};

function oneMonthEtf(etfs: EtfCard[], symbol: EtfCard["symbol"]) {
  return etfs.find((etf) => etf.symbol === symbol)?.returns.oneMonth ?? null;
}

function isUp(value: number | null) {
  return value != null && value > 0;
}

function isDown(value: number | null) {
  return value != null && value < 0;
}

export function interpretRegime(macros: MacroCard[], etfs: EtfCard[]): RegimeResult {
  const tenYearChange = macros.find((macro) => macro.id === "DGS10")?.changes.oneMonth ?? null;
  const qqq = oneMonthEtf(etfs, "QQQ");
  const xbi = oneMonthEtf(etfs, "XBI");
  const xlv = oneMonthEtf(etfs, "XLV");
  const iwm = oneMonthEtf(etfs, "IWM");

  const signals = [
    `10Y 1M: ${tenYearChange == null ? "N/A" : `${tenYearChange.toFixed(1)} bp`}`,
    `QQQ 1M: ${qqq == null ? "N/A" : `${qqq.toFixed(2)}%`}`,
    `XBI 1M: ${xbi == null ? "N/A" : `${xbi.toFixed(2)}%`}`,
    `XLV 1M: ${xlv == null ? "N/A" : `${xlv.toFixed(2)}%`}`,
    `IWM 1M: ${iwm == null ? "N/A" : `${iwm.toFixed(2)}%`}`,
  ];

  if (isDown(tenYearChange) && isUp(qqq) && isUp(xbi)) {
    return {
      label: "Rate Relief Risk-On",
      descriptionKo: "금리 하락과 성장주, 바이오 강세가 함께 나타나 위험자산 선호가 개선된 상태입니다.",
      signals,
    };
  }

  if (isUp(tenYearChange) && isDown(qqq) && isDown(xbi)) {
    return {
      label: "Higher-for-Longer Pressure",
      descriptionKo: "금리 상승과 성장주, 바이오 약세가 겹쳐 긴축 부담이 큰 환경입니다.",
      signals,
    };
  }

  if (isUp(xlv) && isDown(iwm)) {
    return {
      label: "Defensive Rotation",
      descriptionKo: "헬스케어가 강하고 소형주가 약해 방어적 업종으로 자금이 이동하는 국면입니다.",
      signals,
    };
  }

  if (isUp(iwm) && isUp(xbi)) {
    return {
      label: "Broad Risk-On",
      descriptionKo: "소형주와 바이오가 함께 강해 시장 위험선호가 넓게 확산되는 국면입니다.",
      signals,
    };
  }

  return {
    label: "Mixed / Transition",
    descriptionKo: "신호가 엇갈려 시장이 방향성을 탐색하거나 전환 구간에 있는 상태입니다.",
    signals,
  };
}
