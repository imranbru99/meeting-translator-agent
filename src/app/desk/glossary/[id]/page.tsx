import { GlossaryEditScreen } from "@/components/glossary-screens";
import { requireDesk } from "@/lib/actor";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireDesk();
  const { id } = await params;
  return <GlossaryEditScreen actor={actor} area="desk" id={id} />;
}
