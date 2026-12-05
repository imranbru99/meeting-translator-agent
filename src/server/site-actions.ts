"use server";

import { audit } from "@/lib/audit";
import { hasPermission, requireActor } from "@/lib/actor";
import type { FormState } from "@/lib/forms";
import { errorRedirect, noticeRedirect } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { CONTACT_STATUSES } from "@/lib/site";
import { checked, clip, isEmail, safeAssetUrl, slugify, str } from "@/lib/text";

export async function sendContact(_prev: FormState, formData: FormData): Promise<FormState> {
  if (str(formData, "company")) noticeRedirect("/contact", "Message received. We will read it on the desk.");
  const name = clip(str(formData, "name"), 80);
  const email = str(formData, "email").toLowerCase();
  const subject = clip(str(formData, "subject"), 140);
  const message = clip(str(formData, "message"), 4000);
  if (name.length < 2) return { error: "Tell us who is writing." };
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  if (subject.length < 2) return { error: "Add a subject." };
  if (message.length < 10) return { error: "Write a message of at least a short sentence." };
  await prisma.contactMessage.create({ data: { name, email, subject, message, status: "NEW" } });
  noticeRedirect("/contact", "Message received. A person on the desk will read it.");
}

async function uniqueSlug(title: string, currentId?: string) {
  const base = slugify(title);
  let slug = base;
  let suffix = 2;
  while (true) {
    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (!existing || existing.id === currentId) return slug;
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "blog.write")) return { error: "You cannot edit the journal." };
  const id = str(formData, "id");
  const title = clip(str(formData, "title"), 140);
  const excerpt = clip(str(formData, "excerpt"), 280);
  const content = clip(str(formData, "content"), 20000);
  const published = checked(formData, "published");
  if (title.length < 2) return { error: "Give the post a title." };
  if (excerpt.length < 10) return { error: "Write a short excerpt." };
  if (content.length < 40) return { error: "The post needs a real paragraph." };
  const slug = await uniqueSlug(str(formData, "slug") || title, id || undefined);
  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return { error: "That post is gone." };
    await prisma.blogPost.update({
      where: { id },
      data: {
        title,
        excerpt,
        content,
        slug,
        published,
        publishedAt: published ? existing.publishedAt ?? new Date() : existing.publishedAt,
      },
    });
    await audit(actor.id, "update", "BlogPost", id, slug);
    noticeRedirect(`/admin/blog/${id}`, "Post saved.");
  }
  const created = await prisma.blogPost.create({
    data: {
      title,
      excerpt,
      content,
      slug,
      published,
      publishedAt: published ? new Date() : null,
      authorId: actor.id,
    },
  });
  await audit(actor.id, "create", "BlogPost", created.id, slug);
  noticeRedirect(`/admin/blog/${created.id}`, "Post created.");
}

export async function deletePost(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "blog.write")) errorRedirect("/admin/blog", "You cannot edit the journal.");
  const id = str(formData, "id");
  await prisma.blogPost.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "BlogPost", id);
  noticeRedirect("/admin/blog", "Post deleted.");
}

export async function updateContactStatus(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "contacts.read")) errorRedirect("/admin", "You cannot read messages.");
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (!(CONTACT_STATUSES as readonly string[]).includes(status)) {
    errorRedirect(`/admin/contacts/${id}`, "Choose a status from the list.");
  }
  await prisma.contactMessage.update({ where: { id }, data: { status } });
  await audit(actor.id, "update", "ContactMessage", id, status);
  noticeRedirect(`/admin/contacts/${id}`, "Message status saved.");
}

export async function deleteContact(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "contacts.read")) errorRedirect("/admin/contacts", "You cannot change messages.");
  const id = str(formData, "id");
  await prisma.contactMessage.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "ContactMessage", id);
  noticeRedirect("/admin/contacts", "Message deleted.");
}

export async function saveTestimonial(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "testimonials.write")) return { error: "You cannot edit testimonials." };
  const id = str(formData, "id");
  const name = clip(str(formData, "name"), 80);
  const role = clip(str(formData, "role"), 120);
  const quote = clip(str(formData, "quote"), 600);
  const published = checked(formData, "published");
  if (name.length < 2 || role.length < 2 || quote.length < 12) {
    return { error: "A testimonial needs a name, a role, and a real quote." };
  }
  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, quote, published } });
    await audit(actor.id, "update", "Testimonial", id, name);
    noticeRedirect(`/admin/testimonials/${id}`, "Testimonial saved.");
  }
  const created = await prisma.testimonial.create({ data: { name, role, quote, published } });
  await audit(actor.id, "create", "Testimonial", created.id, name);
  noticeRedirect(`/admin/testimonials/${created.id}`, "Testimonial created.");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "testimonials.write")) {
    errorRedirect("/admin/testimonials", "You cannot edit testimonials.");
  }
  const id = str(formData, "id");
  await prisma.testimonial.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "Testimonial", id);
  noticeRedirect("/admin/testimonials", "Testimonial deleted.");
}

export async function savePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "pricing.write")) return { error: "You cannot edit pricing." };
  const id = str(formData, "id");
  const name = clip(str(formData, "name"), 60);
  const priceLabel = clip(str(formData, "priceLabel"), 40);
  const description = clip(str(formData, "description"), 240);
  const features = clip(str(formData, "features"), 1000);
  const sortOrder = Number(str(formData, "sortOrder") || "0");
  const highlighted = checked(formData, "highlighted");
  if (name.length < 2 || priceLabel.length < 1 || description.length < 8) {
    return { error: "A plan needs a name, a price label, and a description." };
  }
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 99) {
    return { error: "Sort order is a whole number from 0 to 99." };
  }
  const data = { name, priceLabel, description, features, highlighted, sortOrder };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
    await audit(actor.id, "update", "PricingPlan", id, name);
    noticeRedirect(`/admin/pricing/${id}`, "Plan saved.");
  }
  const created = await prisma.pricingPlan.create({ data });
  await audit(actor.id, "create", "PricingPlan", created.id, name);
  noticeRedirect(`/admin/pricing/${created.id}`, "Plan created.");
}

export async function deletePlan(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "pricing.write")) errorRedirect("/admin/pricing", "You cannot edit pricing.");
  const id = str(formData, "id");
  await prisma.pricingPlan.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "PricingPlan", id);
  noticeRedirect("/admin/pricing", "Plan deleted.");
}

export async function saveMedia(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "media.write")) return { error: "You cannot edit media records." };
  const id = str(formData, "id");
  const filename = clip(str(formData, "filename"), 120);
  const mimeType = clip(str(formData, "mimeType"), 80);
  const url = safeAssetUrl(str(formData, "url"));
  const alt = clip(str(formData, "alt"), 180);
  if (filename.length < 1 || !mimeType.includes("/")) return { error: "Add a filename and a mime type such as image/svg+xml." };
  if (!url) return { error: "Use a site path or an http(s) address." };
  const data = { filename, mimeType, url, alt };
  if (id) {
    await prisma.mediaAsset.update({ where: { id }, data });
    await audit(actor.id, "update", "MediaAsset", id, filename);
    noticeRedirect(`/admin/media/${id}`, "Media record saved.");
  }
  const created = await prisma.mediaAsset.create({ data: { ...data, userId: actor.id } });
  await audit(actor.id, "create", "MediaAsset", created.id, filename);
  noticeRedirect(`/admin/media/${created.id}`, "Media record created.");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "media.write")) errorRedirect("/admin/media", "You cannot edit media records.");
  const id = str(formData, "id");
  await prisma.mediaAsset.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "MediaAsset", id);
  noticeRedirect("/admin/media", "Media record deleted.");
}
