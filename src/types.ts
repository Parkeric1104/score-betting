export interface MatchResult {
  home: number;
  away: number;
}

export interface Match {
  id: string;
  homeCode: string; // FIFA country code
  awayCode: string;
  kickoff: number; // 경기 시작 시각(ms epoch) = 예측 마감 시각
  result?: MatchResult | null; // 결과 입력 전이면 없음
  note?: string; // 대회명/메모 (선택)
  createdAt: number;
}

export interface Prediction {
  name: string;
  home: number;
  away: number;
  at: number;
}

// matchId -> userId -> Prediction
export type PredictionMap = Record<string, Record<string, Prediction>>;
