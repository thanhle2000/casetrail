import type { Metadata } from "next";
import { CasesView } from "../../cases-view";

export const metadata: Metadata = { title: "Ticket" };

export default async function CasePage({ params }: PageProps<"/case/[id]">) {
  const { id } = await params;
  return <CasesView id={id} />;
}
