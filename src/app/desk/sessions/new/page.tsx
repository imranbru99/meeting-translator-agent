import { SessionCreateScreen } from "@/components/session-screens";
import { requireDesk } from "@/lib/actor";

export default async function Page() {
  const actor = await requireDesk();
  return <SessionCreateScreen actor={actor} area="desk" />;
}
