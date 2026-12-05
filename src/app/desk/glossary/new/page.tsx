import { GlossaryEditScreen } from "@/components/glossary-screens";
import { requireDesk } from "@/lib/actor";

export default async function Page() {
  const actor = await requireDesk();
  return <GlossaryEditScreen actor={actor} area="desk" />;
}
