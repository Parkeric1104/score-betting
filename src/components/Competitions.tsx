import { useMemo } from "react";
import type { Match, PredictionMap } from "../types";
import { COUNTRY_BY_CODE } from "../data/countries";
import { isExact, leaderboard, matchStatus } from "../scoring";

const OTHER = "기타 경기";

function compOf(m: Match): string {
  return (m.note && m.note.trim()) || OTHER;
}

function flag(code: string): string {
  return COUNTRY_BY_CODE[code]?.flag ?? "🏳️";
}

export default function Competitions({
  matches,
  predictions,
  myName,
  now,
}: {
  matches: Record<string, Match>;
  predictions: PredictionMap;
  myName: string;
  now: number;
}) {
  // 대회명 -> 경기 목록 (킥오프 순)
  const groups = useMemo(() => {
    const map = new Map<string, Match[]>();
    for (const m of Object.values(matches)) {
      const key = compOf(m);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(m);
    }
    for (const list of map.values()) list.sort((a, b) => a.kickoff - b.kickoff);
    // 경기가 많은(또는 최근) 대회 먼저
    return [...map.entries()].sort((a, b) => {
      const la = Math.max(...a[1].map((m) => m.kickoff));
      const lb = Math.max(...b[1].map((m) => m.kickoff));
      return lb - la;
    });
  }, [matches]);

  if (groups.length === 0) {
    return <p className="muted center-t">아직 등록된 경기가 없습니다.</p>;
  }

  return (
    <>
      {groups.map(([name, list]) => (
        <CompetitionBoard
          key={name}
          name={name}
          list={list}
          predictions={predictions}
          myName={myName}
          now={now}
        />
      ))}
    </>
  );
}

function CompetitionBoard({
  name,
  list,
  predictions,
  myName,
  now,
}: {
  name: string;
  list: Match[];
  predictions: PredictionMap;
  myName: string;
  now: number;
}) {
  // 이 대회 경기만으로 순위 계산
  const subset: Record<string, Match> = Object.fromEntries(list.map((m) => [m.id, m]));
  const rows = leaderboard(subset, predictions);
  const finished = list.filter((m) => m.result).length;

  return (
    <div className="card comp">
      <div className="comp-head">
        <h3>🏆 {name}</h3>
        <span className="muted small">
          경기 {list.length} · 종료 {finished} · 참가 {rows.length}명
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="muted small">아직 예측한 참가자가 없습니다.</p>
      ) : (
        <div className="board-scroll">
          <table className="board">
            <thead>
              <tr>
                <th className="sticky-col">참가자</th>
                {list.map((m) => {
                  const st = matchStatus(m, now);
                  return (
                    <th key={m.id} className="m-col">
                      <div className="m-teams">
                        {flag(m.homeCode)}
                        <span className="m-vs">:</span>
                        {flag(m.awayCode)}
                      </div>
                      <div className={`m-sub ${st}`}>
                        {m.result ? `${m.result.home}:${m.result.away}` : st === "open" ? "예정" : "마감"}
                      </div>
                    </th>
                  );
                })}
                <th className="pts-col">점수</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.userId} className={r.name === myName ? "me" : ""}>
                  <td className="sticky-col name-cell">{r.name}</td>
                  {list.map((m) => {
                    const p = predictions[m.id]?.[r.userId];
                    const st = matchStatus(m, now);
                    if (!p) return <td key={m.id} className="cell empty">–</td>;
                    if (st === "open") {
                      // 진행 전: 점수 비공개, 입력 여부만
                      return (
                        <td key={m.id} className="cell pending" title="예측 입력함">
                          ✅
                        </td>
                      );
                    }
                    const correct = m.result && isExact(p, m.result);
                    return (
                      <td key={m.id} className={`cell ${correct ? "hit" : ""}`}>
                        {p.home}:{p.away}
                        {correct ? " 🎯" : ""}
                      </td>
                    );
                  })}
                  <td className="cell pts">{r.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted tiny">진행 전 경기는 ✅(입력함)만 표시되고, 마감 후 예측이 공개됩니다.</p>
    </div>
  );
}
