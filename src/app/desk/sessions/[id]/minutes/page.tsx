import { SessionMinutesScreen } from "@/components/session-screens";
import { requireDesk } from "@/lib/actor";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireDesk();
  const { id } = await params;
  return <SessionMinutesScreen actor={actor} area="desk" id={id} />;
}
