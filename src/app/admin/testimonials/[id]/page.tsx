import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { DeleteForm } from "@/components/delete-form";
import { Flash } from "@/components/flash";
import { QuoteFields } from "@/components/quote-fields";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteTestimonial, saveTestimonial } from "@/server/site-actions";

export default async function TestimonialDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "testimonials.write")) {
    errorRedirect("/admin/testimonials", "You cannot edit testimonials.");
  }
  const { id } = await params;
  const quote = await prisma.testimonial.findUnique({ where: { id } });
  if (!quote) notFound();
  const query = await searchParams;
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <h1>{quote.name}</h1>
      <ActionForm action={saveTestimonial} submitLabel="Save quote">
        <input type="hidden" name="id" value={quote.id} />
        <QuoteFields name={quote.name} role={quote.role} quote={quote.quote} published={quote.published} />
      </ActionForm>
      <DeleteForm action={deleteTestimonial} id={quote.id} label="Delete quote" message="Delete this testimonial?" />
    </div>
  );
}
