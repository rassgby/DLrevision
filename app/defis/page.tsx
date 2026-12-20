import type { Metadata } from "next";
import DefisView from "@/components/DefisView";

export const metadata: Metadata = { title: "Défis" };

export default function Page() {
  return <DefisView />;
}
