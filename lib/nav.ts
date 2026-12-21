"use client";
import { useSyncExternalStore } from "react";

/** État de la sidebar : `drawer` = tiroir ouvert (petits écrans), `collapsed` = repliée (grands écrans). */
type Nav = { drawer: boolean; collapsed: boolean };

let state: Nav = { drawer: false, collapsed: false };
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

export const useNav = () => useSyncExternalStore(subscribe, () => state, () => state);

export function setNav(p: Partial<Nav>) {
  state = { ...state, ...p };
  listeners.forEach((f) => f());
}

/** Bouton « menu » : replie la sidebar sur grand écran, ouvre le tiroir sur petit écran. */
export function toggleNav() {
  if (matchMedia("(min-width:1100px)").matches) setNav({ collapsed: !state.collapsed });
  else setNav({ drawer: !state.drawer });
}
