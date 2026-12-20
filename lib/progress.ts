"use client";
import { useSyncExternalStore } from "react";

export type Progress = {
  done: Record<string, 1>;
  q: Record<string, 1>;
  /** dernière leçon ouverte, ex. « 2-3 » */
  last?: string;
};

const KEY = "dl-pas-a-pas";
const EMPTY: Progress = { done: {}, q: {} };
let cache: Progress = EMPTY;
let raw: string | null = null;
let broken = false; // localStorage indisponible : on garde l'état en mémoire
const listeners = new Set<() => void>();

function read(): Progress {
  if (broken) return cache;
  let r: string | null;
  try {
    r = localStorage.getItem(KEY);
  } catch {
    broken = true;
    return cache;
  }
  if (r === raw) return cache;
  raw = r;
  try {
    const v = JSON.parse(r ?? "null");
    cache = v && v.done && v.q ? v : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: Progress) {
  cache = next;
  try {
    raw = JSON.stringify(next);
    localStorage.setItem(KEY, raw);
  } catch {
    broken = true;
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export const useProgress = () =>
  useSyncExternalStore(subscribe, read, () => EMPTY);

export function markDone(key: string) {
  const p = read();
  if (!p.done[key]) write({ ...p, done: { ...p.done, [key]: 1 } });
}
export function markQuiz(id: string) {
  const p = read();
  if (!p.q[id]) write({ ...p, q: { ...p.q, [id]: 1 } });
}
export function setLast(key: string) {
  const p = read();
  if (p.last !== key) write({ ...p, last: key });
}

/** Lecture directe, hors rendu (gestionnaires d'événements). */
export const getProgress = read;
