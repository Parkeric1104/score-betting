import type { Match, PredictionMap } from "../types";
import { leaderboard } from "../scoring";

export default function Leaderboard({
  matches,
  predictions,
  myName,
}: {
  matches: Record<string, Match>;
  predictions: PredictionMap;
  myName: string;
}) {
  const rows = leaderboard(matches, predictions);
  const finishedCount = Object.values(matches).filter((m) => m.result).length;

  if (rows.length === 0) {
    return <p className="muted center-t">아직 예측한 참가자가 없습니다.</p>;
  }

  const medals = ["🥇", "🥈", "🥉"];
  return (
    <div className="card">
      <p className="muted small">종료된 경기 {finishedCount}개 기준 · 정확히 맞히면 1점</p>
      <div className="lb">
        <div className="lb-head">
          <span>순위</span>
          <span>참가자</span>
          <span>정답</span>
          <span>점수</span>
        </div>
        {rows.map((r, i) => (
          <div key={r.userId} className={`lb-row ${r.name === myName ? "me" : ""}`}>
            <span className="rank">{medals[i] ?? i + 1}</span>
            <span className="lb-name">{r.name}</span>
            <span className="muted">
              {r.correct}/{r.predicted}
            </span>
            <span className="lb-pts">{r.points}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
