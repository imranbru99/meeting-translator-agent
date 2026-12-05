import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { DeleteForm } from "@/components/delete-form";
import { Flash } from "@/components/flash";
import { PlanFields } from "@/components/plan-fields";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deletePlan, savePlan } from "@/server/site-actions";

export default async function PlanDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "pricing.write")) errorRedirect("/admin/pricing", "You cannot edit pricing.");
  const { id } = await params;
  const plan = await prisma.pricingPlan.findUnique({ where: { id } });
  if (!plan) notFound();
  const query = await searchParams;
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <h1>{plan.name}</h1>
      <ActionForm action={savePlan} submitLabel="Save plan">
        <input type="hidden" name="id" value={plan.id} />
        <PlanFields
          name={plan.name}
          priceLabel={plan.priceLabel}
          description={plan.description}
          features={plan.features}
          sortOrder={plan.sortOrder}
          highlighted={plan.highlighted}
        />
      </ActionForm>
      <DeleteForm action={deletePlan} id={plan.id} label="Delete plan" message="Delete this plan?" />
    </div>
  );
}