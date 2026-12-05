"use server";

import { compare, hash } from "bcryptjs";
import { audit } from "@/lib/audit";
import { getActor, requireActor } from "@/lib/actor";
import type { FormState } from "@/lib/forms";
import { noticeRedirect } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { TIMEZONES } from "@/lib/site";
import { checked, clip, str } from "@/lib/text";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  const name = clip(str(formData, "name"), 80);
  const bio = clip(str(formData, "bio"), 400);
  const timezone = str(formData, "timezone");
  if (name.length < 2) return { error: "Your name needs at least two characters." };
  if (!(TIMEZONES as readonly string[]).includes(timezone)) return { error: "Choose a timezone from the list." };
  await prisma.user.update({ where: { id: actor.id }, data: { name, bio, timezone } });
  await audit(actor.id, "update", "User", actor.id, "profile");
  noticeRedirect("/desk/profile", "Profile saved.");
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  const current = str(formData, "current");
  const next = str(formData, "next");
  const confirm = str(formData, "confirm");
  if (next.length < 8) return { error: "Use at least 8 characters." };
  if (next !== confirm) return { error: "The new password and the confirmation do not match." };
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user || !(await compare(current, user.passwordHash))) return { error: "The current password does not match." };
  await prisma.user.update({ where: { id: actor.id }, data: { passwordHash: await hash(next, 10) } });
  await audit(actor.id, "update", "User", actor.id, "password");
  noticeRedirect("/desk/profile", "Password updated.");
}

export async function updateDigest(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  const digestEnabled = checked(formData, "digestEnabled");
  await prisma.user.update({ where: { id: actor.id }, data: { digestEnabled } });
  await audit(actor.id, "update", "User", actor.id, `digest ${digestEnabled ? "on" : "off"}`);
  noticeRedirect("/desk/settings", "Desk preferences saved.");
}

export async function markNotificationRead(formData: FormData) {
  const actor = await getActor();
  if (!actor) return;
  const id = str(formData, "id");
  await prisma.notification.updateMany({ where: { id, userId: actor.id }, data: { read: true } });
  noticeRedirect("/desk/notifications", "Notice marked read.");
}

export async function markAllNotificationsRead() {
  const actor = await requireActor();
  await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  noticeRedirect("/desk/notifications", "All notices marked read.");
}
