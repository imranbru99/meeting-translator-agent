import { SessionMinutesScreen } from "@/components/session-screens";
import { requireAdmin } from "@/lib/actor";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireAdmin();
  const { id } = await params;
  return <SessionMinutesScreen actor={actor} area="admin" id={id} />;
}
