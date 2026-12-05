import { ActionForm } from "@/components/action-form";
import { QuoteFields } from "@/components/quote-fields";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { saveTestimonial } from "@/server/site-actions";

export default async function NewTestimonialPage() {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "testimonials.write")) {
    errorRedirect("/admin/testimonials", "You cannot edit testimonials.");
  }
  return (
    <div className="grid gap-5">
      <h1>New testimonial</h1>
      <ActionForm action={saveTestimonial} submitLabel="Save quote">
        <QuoteFields published={false} />
      </ActionForm>
    </div>
  );
}
