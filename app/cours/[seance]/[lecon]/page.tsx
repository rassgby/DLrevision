import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LessonPlayer from "@/components/LessonPlayer";
import { ALL } from "@/lib/data";

export const dynamicParams = false;

type Props = { params: Promise<{ seance: string; lecon: string }> };

export function generateStaticParams() {
  return ALL.flatMap((s) => s.lessons.map((_, i) => ({ seance: String(s.n), lecon: String(i + 1) })));
}

async function resolve(params: Props["params"]) {
  const { seance, lecon } = await params;
  const si = ALL.findIndex((s) => s.n === +seance);
  const li = +lecon - 1;
  if (si < 0 || !Number.isInteger(li) || li < 0 || li >= ALL[si].lessons.length) notFound();
  return { si, li };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { si, li } = await resolve(params);
  const l = ALL[si].lessons[li];
  return { title: `${l.title} · séance ${ALL[si].n}`, description: l.lede };
}

export default async function LessonPage({ params }: Props) {
  const { si, li } = await resolve(params);
  return <LessonPlayer key={`${si}-${li}`} si={si} li={li} />;
}
