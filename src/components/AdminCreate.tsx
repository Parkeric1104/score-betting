import { useState } from "react";
import CountrySelect from "./CountrySelect";
import { createMatch } from "../hooks/useBetting";

export default function AdminCreate() {
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [kickoff, setKickoff] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit() {
    setErr("");
    if (!home || !away) return setErr("두 팀을 모두 선택하세요.");
    if (home === away) return setErr("서로 다른 팀을 선택하세요.");
    const ms = new Date(kickoff).getTime();
    if (!kickoff || Number.isNaN(ms)) return setErr("경기 시작 시간을 입력하세요.");
    setBusy(true);
    await createMatch(home, away, ms, note.trim());
    setHome("");
    setAway("");
    setKickoff("");
    setNote("");
    setBusy(false);
  }

  return (
    <div className="card admin-create">
      <h3>➕ 경기 등록 (관리자)</h3>
      <div className="vs-row">
        <CountrySelect value={home} onChange={setHome} placeholder="홈 팀 검색" />
        <span className="vs">vs</span>
        <CountrySelect value={away} onChange={setAway} placeholder="원정 팀 검색" />
      </div>
      <label className="label">경기 시작 시간 (이 시각까지 예측 가능)</label>
      <input
        className="input"
        type="datetime-local"
        value={kickoff}
        onChange={(e) => setKickoff(e.target.value)}
      />
      <label className="label">대회/메모 (선택)</label>
      <input
        className="input"
        value={note}
        maxLength={40}
        placeholder="예: 월드컵 조별리그 1차전"
        onChange={(e) => setNote(e.target.value)}
      />
      {err && <p className="danger small">{err}</p>}
      <button className="btn primary" disabled={busy} onClick={submit}>
        경기 등록
      </button>
    </div>
  );
}
