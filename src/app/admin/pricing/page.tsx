import Link from "next/link";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { prisma } from "@/lib/prisma";

export default async function PricingAdminPage() {
  const actor = await requireAdmin();
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Pricing</p>
          <h1 className="mt-2">Plans on the public page</h1>
        </div>
        {hasPermission(actor, "pricing.write") ? (
          <Link className="btn btn-primary" href="/admin/pricing/new">
            New plan
          </Link>
        ) : null}
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Name</th>
              <th>Price</th>
              <th>Highlight</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((plan) => (
              <tr key={plan.id}>
                <td>{plan.sortOrder}</td>
                <td>
                  <Link href={`/admin/pricing/${plan.id}`}>{plan.name}</Link>
                </td>
                <td>{plan.priceLabel}</td>
                <td>{plan.highlighted ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
