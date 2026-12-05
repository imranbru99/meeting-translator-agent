import { SessionDetailScreen } from "@/components/session-screens";
import { requireAdmin } from "@/lib/actor";
import type { Query } from "@/lib/query";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requireAdmin();
  const { id } = await params;
  return <SessionDetailScreen actor={actor} area="admin" id={id} query={await searchParams} />;
}
