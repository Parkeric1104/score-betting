import type { Match, MatchResult, Prediction, PredictionMap } from "./types";

export type MatchStatus = "open" | "locked" | "finished";

export function matchStatus(m: Match, now: number): MatchStatus {
  if (m.result) return "finished";
  if (now >= m.kickoff) return "locked";
  return "open";
}

// 정확히만 배점: 스코어를 정확히 맞히면 1점
export function isExact(pred: Prediction, result: MatchResult): boolean {
  return pred.home === result.home && pred.away === result.away;
}

export interface LeaderRow {
  userId: string;
  name: string;
  points: number;
  correct: number;
  predicted: number;
}

export function leaderboard(
  matches: Record<string, Match>,
  predictions: PredictionMap
): LeaderRow[] {
  const byUser = new Map<string, LeaderRow>();
  for (const [matchId, m] of Object.entries(matches)) {
    const preds = predictions[matchId] ?? {};
    for (const [userId, p] of Object.entries(preds)) {
      const row =
        byUser.get(userId) ?? { userId, name: p.name, points: 0, correct: 0, predicted: 0 };
      row.name = p.name; // 가장 최근 이름 반영
      row.predicted += 1;
      if (m.result && isExact(p, m.result)) {
        row.points += 1;
        row.correct += 1;
      }
      byUser.set(userId, row);
    }
  }
  return [...byUser.values()].sort(
    (a, b) => b.points - a.points || b.predicted - a.predicted || a.name.localeCompare(b.name)
  );
}

// 경기 시작까지 남은 시간 사람이 읽기 좋은 형태로
export function formatCountdown(ms: number): string {
  if (ms <= 0) return "마감";
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}일 ${h}시간`;
  if (h > 0) return `${h}시간 ${m}분`;
  if (m > 0) return `${m}분 ${sec}초`;
  return `${sec}초`;
}

export function formatKickoff(ms: number): string {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ms));
}
