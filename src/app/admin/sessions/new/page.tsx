import { SessionCreateScreen } from "@/components/session-screens";
import { requireAdmin } from "@/lib/actor";

export default async function Page() {
  const actor = await requireAdmin();
  return <SessionCreateScreen actor={actor} area="admin" />;
}
