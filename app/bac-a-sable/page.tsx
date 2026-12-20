import type { Metadata } from "next";
import Sandbox from "@/components/Sandbox";

export const metadata: Metadata = { title: "Bac à sable" };

export default function Page() {
  return <Sandbox />;
}
