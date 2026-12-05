import { GlossaryEditScreen } from "@/components/glossary-screens";
import { requireAdmin } from "@/lib/actor";

export default async function Page() {
  const actor = await requireAdmin();
  return <GlossaryEditScreen actor={actor} area="admin" />;
}
