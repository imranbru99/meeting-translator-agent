import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap grid gap-8 py-12">
      <div>
        <p className="kicker">Pricing</p>
        <h1 className="mt-3">A seat for the person who pastes</h1>
        <p className="muted mt-3 max-w-2xl">
          Every plan writes minutes the same way. Studio and Assembly add the shared glossary editors, the job
          queue, and the ledger.
        </p>
      </div>
      <div className="plans">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? "plan highlight" : "plan"}>
            <p className="kicker" style={plan.highlighted ? { color: "#ddd6fe" } : undefined}>
              {plan.name}
            </p>
            <h2 className="mt-2 text-4xl">{plan.priceLabel}</h2>
            <p className="mt-3">{plan.description}</p>
            <ul>
              {plan.features
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => (
                  <li key={line}>{line}</li>
                ))}
            </ul>
          </article>
        ))}
      </div>
      <p>
        <Link className="btn btn-primary" href="/register">
          Open a Folio seat
        </Link>
      </p>
    </div>
  );
}
