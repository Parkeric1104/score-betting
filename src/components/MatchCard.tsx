import { useState } from "react";
import type { Match, Prediction } from "../types";
import { COUNTRY_BY_CODE } from "../data/countries";
import {
  clearMatchResult,
  deleteMatch,
  setMatchResult,
  submitPrediction,
} from "../hooks/useBetting";
import { formatCountdown, formatKickoff, isExact, matchStatus } from "../scoring";

function Team({ code, align }: { code: string; align: "left" | "right" }) {
  const c = COUNTRY_BY_CODE[code];
  return (
    <div className={`team ${align}`}>
      <span className="flag big">{c?.flag ?? "🏳️"}</span>
      <span className="team-name">{c?.name ?? code}</span>
    </div>
  );
}

export default function MatchCard({
  match,
  preds,
  myId,
  myName,
  isAdmin,
  now,
}: {
  match: Match;
  preds: Record<string, Prediction>;
  myId: string;
  myName: string;
  isAdmin: boolean;
  now: number;
}) {
  const status = matchStatus(match, now);
  const mine = preds[myId];
  const [h, setH] = useState(mine ? String(mine.home) : "");
  const [a, setA] = useState(mine ? String(mine.away) : "");
  const [rh, setRh] = useState(match.result ? String(match.result.home) : "");
  const [ra, setRa] = useState(match.result ? String(match.result.away) : "");
  const [editing, setEditing] = useState(false);

  const predList = Object.entries(preds).map(([uid, p]) => ({ uid, ...p }));

  async function savePrediction() {
    if (!myName.trim()) return;
    const hn = parseInt(h, 10);
    const an = parseInt(a, 10);
    if (Number.isNaN(hn) || Number.isNaN(an) || hn < 0 || an < 0) return;
    await submitPrediction(match.id, myId, myName.trim(), hn, an);
    setEditing(false);
  }

  async function saveResult() {
    const hn = parseInt(rh, 10);
    const an = parseInt(ra, 10);
    if (Number.isNaN(hn) || Number.isNaN(an) || hn < 0 || an < 0) return;
    await setMatchResult(match.id, hn, an);
  }

  return (
    <div className={`card match ${status}`}>
      {match.note && <div className="match-note">{match.note}</div>}

      <div className="match-head">
        <Team code={match.homeCode} align="left" />
        <div className="score-mid">
          {match.result ? (
            <div className="final-score">
              {match.result.home} : {match.result.away}
            </div>
          ) : (
            <div className="vs-label">VS</div>
          )}
          <div className={`status-badge ${status}`}>
            {status === "open" && `⏳ ${formatCountdown(match.kickoff - now)} 남음`}
            {status === "locked" && "🔒 예측 마감"}
            {status === "finished" && "✅ 종료"}
          </div>
        </div>
        <Team code={match.awayCode} align="right" />
      </div>

      <div className="kickoff">🕐 {formatKickoff(match.kickoff)}</div>

      {/* 예측 영역 */}
      {status === "open" ? (
        !myName.trim() ? (
          <p className="muted small center-t">상단에 닉네임을 먼저 입력하면 예측할 수 있어요.</p>
        ) : mine && !editing ? (
          <div className="my-pred">
            <span>
              내 예측: <b>{mine.home} : {mine.away}</b>
            </span>
            <button className="btn ghost mini" onClick={() => setEditing(true)}>
              수정
            </button>
          </div>
        ) : (
          <div className="pred-input">
            <input
              className="score-in"
              type="number"
              min={0}
              value={h}
              onChange={(e) => setH(e.target.value)}
            />
            <span className="colon">:</span>
            <input
              className="score-in"
              type="number"
              min={0}
              value={a}
              onChange={(e) => setA(e.target.value)}
            />
            <button className="btn primary mini" onClick={savePrediction}>
              {mine ? "수정 저장" : "예측 등록"}
            </button>
          </div>
        )
      ) : (
        <div className="my-pred">
          {mine ? (
            <span>
              내 예측: <b>{mine.home} : {mine.away}</b>{" "}
              {match.result &&
                (isExact(mine, match.result) ? (
                  <span className="safe">정답 +1점 🎯</span>
                ) : (
                  <span className="muted">아쉽게 빗나감</span>
                ))}
            </span>
          ) : (
            <span className="muted">예측 안 함</span>
          )}
        </div>
      )}

      {/* 다른 사람 예측 (마감 후 공개) */}
      {status !== "open" && predList.length > 0 && (
        <details className="pred-all">
          <summary>참가자 예측 {predList.length}명</summary>
          <div className="pred-rows">
            {predList
              .sort((x, y) => x.name.localeCompare(y.name))
              .map((p) => {
                const correct = match.result && isExact(p, match.result);
                return (
                  <div key={p.uid} className={`pred-row ${correct ? "hit" : ""}`}>
                    <span>{p.name}</span>
                    <span>
                      {p.home} : {p.away} {correct ? "🎯" : ""}
                    </span>
                  </div>
                );
              })}
          </div>
        </details>
      )}

      {/* 관리자 컨트롤 */}
      {isAdmin && (
        <div className="admin-box">
          <div className="admin-result">
            <span className="muted small">실제 결과</span>
            <input
              className="score-in"
              type="number"
              min={0}
              value={rh}
              onChange={(e) => setRh(e.target.value)}
            />
            <span className="colon">:</span>
            <input
              className="score-in"
              type="number"
              min={0}
              value={ra}
              onChange={(e) => setRa(e.target.value)}
            />
            <button className="btn primary mini" onClick={saveResult}>
              결과 확정
            </button>
          </div>
          <div className="admin-actions">
            {match.result && (
              <button className="btn ghost mini" onClick={() => clearMatchResult(match.id)}>
                결과 취소
              </button>
            )}
            <button
              className="btn danger-btn mini"
              onClick={() => {
                if (confirm("이 경기를 삭제할까요? 예측도 함께 삭제됩니다.")) deleteMatch(match.id);
              }}
            >
              🗑 삭제
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
