import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCase } from "@/lib/sample/cases";
import { CasesView } from "../../cases-view";

export async function generateMetadata({ params }: PageProps<"/case/[id]">): Promise<Metadata> {
  return { title: getCase((await params).id)?.customer ?? "Case not found" };
}

export default async function CasePage({ params, searchParams }: PageProps<"/case/[id]">) {
  const c = getCase((await params).id);
  if (!c) notFound();
  const { record } = await searchParams;
  return <CasesView key={`${c.id}-${record ?? ""}`} id={c.id} record={typeof record === "string" ? record : undefined} />;
}
