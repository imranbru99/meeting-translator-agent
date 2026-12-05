import Link from "next/link";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { prisma } from "@/lib/prisma";

export default async function TestimonialsPage() {
  const actor = await requireAdmin();
  const quotes = await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Quotes</p>
          <h1 className="mt-2">Testimonials</h1>
        </div>
        {hasPermission(actor, "testimonials.write") ? (
          <Link className="btn btn-primary" href="/admin/testimonials/new">
            New quote
          </Link>
        ) : null}
      </div>
      <div className="grid gap-3">
        {quotes.map((quote) => (
          <article key={quote.id} className="card">
            <p className="kicker">{quote.published ? "Published" : "Hidden"}</p>
            <h2 className="mt-2 text-2xl">
              <Link href={`/admin/testimonials/${quote.id}`}>{quote.name}</Link>
            </h2>
            <p className="muted">{quote.role}</p>
            <p className="mt-2">{quote.quote}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
