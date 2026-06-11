import { useEffect, useMemo, useState } from "react";
import { firebaseReady } from "./firebase";
import {
  ADMIN_CODE,
  getMyId,
  getMyName,
  isAdminSaved,
  setAdmin,
  setMyName,
  useBetting,
} from "./hooks/useBetting";
import { matchStatus } from "./scoring";
import type { Match } from "./types";
import MatchCard from "./components/MatchCard";
import AdminCreate from "./components/AdminCreate";
import Leaderboard from "./components/Leaderboard";
import Competitions from "./components/Competitions";

type Tab = "matches" | "competitions" | "leaderboard";

export default function App() {
  const myId = getMyId();
  const [name, setName] = useState(getMyName());
  const [admin, setAdminState] = useState(isAdminSaved());
  const [tab, setTab] = useState<Tab>("matches");
  const [now, setNow] = useState(Date.now());
  const { matches, predictions, loading } = useBetting();

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const sorted = useMemo(() => {
    const list = Object.values(matches);
    const rank: Record<string, number> = { open: 0, locked: 1, finished: 2 };
    return list.sort((x, y) => {
      const sx = matchStatus(x, now);
      const sy = matchStatus(y, now);
      if (rank[sx] !== rank[sy]) return rank[sx] - rank[sy];
      // open/locked: 가까운 경기 먼저, finished: 최근 경기 먼저
      return sx === "finished" ? y.kickoff - x.kickoff : x.kickoff - y.kickoff;
    });
  }, [matches, now]);

  function onNameChange(v: string) {
    setName(v);
    setMyName(v);
  }

  function toggleAdmin() {
    if (admin) {
      setAdmin(false);
      setAdminState(false);
      return;
    }
    const code = window.prompt("관리자 코드를 입력하세요");
    if (code === null) return;
    if (code === ADMIN_CODE) {
      setAdmin(true);
      setAdminState(true);
    } else {
      alert("관리자 코드가 올바르지 않습니다.");
    }
  }

  if (!firebaseReady) {
    return (
      <div className="screen center">
        <div className="card warn">
          <h2>⚙️ Firebase 설정 필요</h2>
          <p className="muted">.env 값을 채운 뒤 다시 실행하세요. (README 참고)</p>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <header className="header">
        <h1 className="brand">⚽ 스코어 내기</h1>
        <button className={`admin-toggle ${admin ? "on" : ""}`} onClick={toggleAdmin}>
          {admin ? "관리자 ✓" : "관리자"}
        </button>
      </header>

      <div className="name-bar">
        <input
          className="input"
          value={name}
          maxLength={12}
          placeholder="닉네임 (예측 시 필요)"
          onChange={(e) => onNameChange(e.target.value)}
        />
      </div>

      <div className="tabs">
        <button className={`tab ${tab === "matches" ? "on" : ""}`} onClick={() => setTab("matches")}>
          경기
        </button>
        <button
          className={`tab ${tab === "competitions" ? "on" : ""}`}
          onClick={() => setTab("competitions")}
        >
          대회별 현황
        </button>
        <button
          className={`tab ${tab === "leaderboard" ? "on" : ""}`}
          onClick={() => setTab("leaderboard")}
        >
          순위표
        </button>
      </div>

      {loading ? (
        <p className="muted center-t">불러오는 중…</p>
      ) : tab === "matches" ? (
        <>
          {admin && <AdminCreate />}
          {sorted.length === 0 ? (
            <p className="muted center-t">
              등록된 경기가 없습니다. {admin ? "위에서 경기를 등록하세요." : "관리자가 경기를 등록할 때까지 기다리세요."}
            </p>
          ) : (
            sorted.map((m: Match) => (
              <MatchCard
                key={m.id}
                match={m}
                preds={predictions[m.id] ?? {}}
                myId={myId}
                myName={name}
                isAdmin={admin}
                now={now}
              />
            ))
          )}
        </>
      ) : tab === "competitions" ? (
        <Competitions matches={matches} predictions={predictions} myName={name} now={now} />
      ) : (
        <Leaderboard matches={matches} predictions={predictions} myName={name} />
      )}

      <footer className="foot muted small">정확한 스코어를 맞히면 1점 · 경기 시작 전까지 예측 가능</footer>
    </div>
  );
}
