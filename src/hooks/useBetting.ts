import { useEffect, useState } from "react";
import { onValue, ref, remove, set, update } from "firebase/database";
import { db } from "../firebase";
import type { Match, Prediction, PredictionMap } from "../types";

/* ---------- 신원/권한 (localStorage) ---------- */

export function getMyId(): string {
  const KEY = "sb_user_id";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = "u_" + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(KEY, id);
  }
  return id;
}

export function getMyName(): string {
  return localStorage.getItem("sb_user_name") ?? "";
}
export function setMyName(name: string) {
  localStorage.setItem("sb_user_name", name);
}

export const ADMIN_CODE: string = import.meta.env.VITE_ADMIN_CODE || "score2026";

export function isAdminSaved(): boolean {
  return localStorage.getItem("sb_admin") === "1";
}
export function setAdmin(on: boolean) {
  if (on) localStorage.setItem("sb_admin", "1");
  else localStorage.removeItem("sb_admin");
}

/* ---------- Firebase refs ---------- */

function matchesRef(path = "") {
  return ref(db!, `betting/matches${path ? "/" + path : ""}`);
}
function predsRef(path = "") {
  return ref(db!, `betting/predictions${path ? "/" + path : ""}`);
}

/* ---------- 구독 ---------- */

export function useBetting() {
  const [matches, setMatches] = useState<Record<string, Match>>({});
  const [predictions, setPredictions] = useState<PredictionMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db) return;
    const u1 = onValue(matchesRef(), (snap) => {
      setMatches((snap.val() ?? {}) as Record<string, Match>);
      setLoading(false);
    });
    const u2 = onValue(predsRef(), (snap) => {
      setPredictions((snap.val() ?? {}) as PredictionMap);
    });
    return () => {
      u1();
      u2();
    };
  }, []);

  return { matches, predictions, loading };
}

/* ---------- 액션 ---------- */

export async function createMatch(
  homeCode: string,
  awayCode: string,
  kickoff: number,
  note: string
) {
  const id = "m_" + Math.random().toString(36).slice(2, 9);
  const match: Match = {
    id,
    homeCode,
    awayCode,
    kickoff,
    note: note || "",
    result: null,
    createdAt: Date.now(),
  };
  await set(matchesRef(id), match);
}

export async function setMatchResult(matchId: string, home: number, away: number) {
  await update(matchesRef(matchId), { result: { home, away } });
}

export async function clearMatchResult(matchId: string) {
  await update(matchesRef(matchId), { result: null });
}

export async function deleteMatch(matchId: string) {
  await remove(matchesRef(matchId));
  await remove(predsRef(matchId));
}

export async function submitPrediction(
  matchId: string,
  userId: string,
  name: string,
  home: number,
  away: number
) {
  const p: Prediction = { name, home, away, at: Date.now() };
  await set(predsRef(`${matchId}/${userId}`), p);
}
