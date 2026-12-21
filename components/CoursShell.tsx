"use client";
import { setNav, useNav } from "@/lib/nav";
import Sidebar from "./Sidebar";

/** Coque des pages de cours : sidebar des séances à gauche, leçon à droite. */
export default function CoursShell({ children }: { children: React.ReactNode }) {
  const nav = useNav();
  return (
    <div className={`shell${nav.collapsed ? " collapsed" : ""}`}>
      {nav.drawer && <div id="scrim" onClick={() => setNav({ drawer: false })} />}
      <Sidebar open={nav.drawer} />
      <main className="content">{children}</main>
    </div>
  );
}
