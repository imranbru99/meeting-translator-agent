import { GlossaryListScreen } from "@/components/glossary-screens";
import { requireDesk } from "@/lib/actor";
import type { Query } from "@/lib/query";

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireDesk();
  return <GlossaryListScreen actor={actor} area="desk" query={await searchParams} />;
}
