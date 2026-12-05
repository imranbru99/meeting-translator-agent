import { ActionForm } from "@/components/action-form";
import { PlanFields } from "@/components/plan-fields";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { savePlan } from "@/server/site-actions";

export default async function NewPlanPage() {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "pricing.write")) errorRedirect("/admin/pricing", "You cannot edit pricing.");
  return (
    <div className="grid gap-5">
      <h1>New plan</h1>
      <ActionForm action={savePlan} submitLabel="Save plan">
        <PlanFields />
      </ActionForm>
    </div>
  );
}
