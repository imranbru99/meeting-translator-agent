import { GlossaryEditScreen } from "@/components/glossary-screens";
import { requireAdmin } from "@/lib/actor";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireAdmin();
  const { id } = await params;
  return <GlossaryEditScreen actor={actor} area="admin" id={id} />;
}
