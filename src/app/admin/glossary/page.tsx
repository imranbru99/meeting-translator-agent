import { GlossaryListScreen } from "@/components/glossary-screens";
import { requireAdmin } from "@/lib/actor";
import type { Query } from "@/lib/query";

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireAdmin();
  return <GlossaryListScreen actor={actor} area="admin" query={await searchParams} />;
}
