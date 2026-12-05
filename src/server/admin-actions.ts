"use server";

import { hash } from "bcryptjs";
import { audit } from "@/lib/audit";
import { hasPermission, requireActor } from "@/lib/actor";
import type { FormState } from "@/lib/forms";
import { errorRedirect, noticeRedirect } from "@/lib/http";
import { processPendingJobs } from "@/lib/jobs";
import { PERMISSIONS, isSystemRole, type PermissionKey } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { PROTECTED_SETTINGS } from "@/lib/settings";
import { clip, isEmail, roleNameOf, settingKeyOf, str } from "@/lib/text";

function selectedPermissions(formData: FormData) {
  const allowed = new Set<string>(PERMISSIONS.map((item) => item.key));
  return formData
    .getAll("permissions")
    .filter((value): value is string => typeof value === "string" && allowed.has(value));
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "users.write")) return { error: "You cannot edit users." };
  const id = str(formData, "id");
  const name = clip(str(formData, "name"), 80);
  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  const roleId = str(formData, "roleId");
  const bio = clip(str(formData, "bio"), 400);
  if (name.length < 2) return { error: "Enter the person's name." };
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) return { error: "That account no longer exists." };
    if (existing.role.name === "ADMIN" && role.name !== "ADMIN") {
      const otherAdmins = await prisma.user.count({
        where: { role: { name: "ADMIN" }, NOT: { id } },
      });
      if (otherAdmins === 0) return { error: "Keep at least one admin." };
    }
    const emailTaken = await prisma.user.findUnique({ where: { email } });
    if (emailTaken && emailTaken.id !== id) return { error: "That email is already in use." };
    if (password && password.length < 8) return { error: "A replacement password needs at least 8 characters." };
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        bio,
        roleId: role.id,
        ...(password ? { passwordHash: await hash(password, 10) } : {}),
      },
    });
    await audit(actor.id, "update", "User", id, email);
    noticeRedirect(`/admin/users/${id}`, "Account saved.");
  }

  if (password.length < 8) return { error: "Set a password of at least 8 characters." };
  const emailTaken = await prisma.user.findUnique({ where: { email } });
  if (emailTaken) return { error: "That email is already in use." };
  const created = await prisma.user.create({
    data: { name, email, bio, roleId: role.id, passwordHash: await hash(password, 10) },
  });
  await audit(actor.id, "create", "User", created.id, email);
  noticeRedirect(`/admin/users/${created.id}`, "Account created.");
}

export async function deleteUser(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "users.delete")) errorRedirect("/admin/users", "You cannot delete users.");
  const id = str(formData, "id");
  if (id === actor.id) errorRedirect("/admin/users", "You cannot delete your own account.");
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) errorRedirect("/admin/users", "That account is already gone.");
  if (user.role.name === "ADMIN") {
    const otherAdmins = await prisma.user.count({
      where: { role: { name: "ADMIN" }, NOT: { id } },
    });
    if (otherAdmins === 0) errorRedirect("/admin/users", "Keep at least one admin.");
  }
  await prisma.user.delete({ where: { id } });
  await audit(actor.id, "delete", "User", id, user.email);
  noticeRedirect("/admin/users", "Account deleted.");
}

export async function saveRole(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "roles.write")) return { error: "You cannot edit roles." };
  const id = str(formData, "id");
  const description = clip(str(formData, "description"), 240);
  const selected = selectedPermissions(formData) as PermissionKey[];
  const existing = id ? await prisma.role.findUnique({ where: { id } }) : null;
  if (id && !existing) return { error: "That role no longer exists." };
  const name = existing && isSystemRole(existing.name) ? existing.name : roleNameOf(str(formData, "name"));
  if (!name) return { error: "Name the role with letters or numbers." };
  if (name === "ADMIN") {
    const missing = (["admin.access", "roles.write", "users.delete"] as const).filter(
      (key) => !selected.includes(key),
    );
    if (missing.length) return { error: "The ADMIN role keeps admin access, role editing, and user deletion." };
  }
  if (name === "STAFF" && (selected.includes("roles.write") || selected.includes("users.delete"))) {
    return { error: "The STAFF role cannot edit roles or delete users." };
  }
  const clash = await prisma.role.findUnique({ where: { name } });
  if (clash && clash.id !== id) return { error: "A role with that name already exists." };

  const permissionRows = await prisma.permission.findMany({ where: { key: { in: selected } } });
  if (id && existing) {
    await prisma.role.update({ where: { id }, data: { name, description } });
    await prisma.rolePermission.deleteMany({ where: { roleId: id } });
    await prisma.rolePermission.createMany({
      data: permissionRows.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
    await audit(actor.id, "update", "Role", id, name);
    noticeRedirect(`/admin/roles/${id}`, "Role saved.");
  }
  const created = await prisma.role.create({ data: { name, description } });
  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: created.id, permissionId: permission.id })),
  });
  await audit(actor.id, "create", "Role", created.id, name);
  noticeRedirect(`/admin/roles/${created.id}`, "Role created.");
}

export async function deleteRole(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "roles.write")) errorRedirect("/admin/roles", "You cannot edit roles.");
  const id = str(formData, "id");
  const role = await prisma.role.findUnique({ where: { id }, include: { _count: { select: { users: true } } } });
  if (!role) errorRedirect("/admin/roles", "That role is already gone.");
  if (isSystemRole(role.name)) errorRedirect("/admin/roles", "System roles stay in place.");
  if (role._count.users > 0) errorRedirect(`/admin/roles/${id}`, "Move people off this role before deleting it.");
  await prisma.role.delete({ where: { id } });
  await audit(actor.id, "delete", "Role", id, role.name);
  noticeRedirect("/admin/roles", "Role deleted.");
}

export async function saveSetting(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "settings.write")) return { error: "You cannot edit settings." };
  const key = settingKeyOf(str(formData, "key"));
  const value = clip(str(formData, "value"), 2000);
  if (!key) return { error: "Use a short setting key that starts with a letter." };
  if (key === "minutesEnabled" && value !== "true" && value !== "false") {
    return { error: "minutesEnabled is either true or false." };
  }
  await prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
  await audit(actor.id, "update", "Setting", key, value);
  noticeRedirect("/admin/settings", "Setting saved.");
}

export async function deleteSetting(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "settings.write")) errorRedirect("/admin/settings", "You cannot edit settings.");
  const key = str(formData, "key");
  if ((PROTECTED_SETTINGS as readonly string[]).includes(key)) {
    errorRedirect("/admin/settings", "That setting stays. Edit its value instead.");
  }
  await prisma.setting.deleteMany({ where: { key } });
  await audit(actor.id, "delete", "Setting", key);
  noticeRedirect("/admin/settings", "Setting removed.");
}

export async function runJobs() {
  const actor = await requireActor();
  if (!hasPermission(actor, "jobs.run")) errorRedirect("/admin/jobs", "You cannot run jobs.");
  const result = await processPendingJobs();
  await audit(actor.id, "run", "Job", null, `${result.done} done, ${result.failed} failed`);
  noticeRedirect(
    "/admin/jobs",
    `Processed ${result.processed}. ${result.done} done, ${result.failed} failed.`,
  );
}

export async function retryJob(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "jobs.run")) errorRedirect("/admin/jobs", "You cannot run jobs.");
  const id = str(formData, "id");
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) errorRedirect("/admin/jobs", "That job is gone.");
  if (job.status === "RUNNING") errorRedirect("/admin/jobs", "That job is already running.");
  await prisma.job.update({
    where: { id },
    data: { status: "PENDING", lastError: "", finishedAt: null, startedAt: null },
  });
  await processPendingJobs();
  await audit(actor.id, "retry", "Job", id, job.type);
  noticeRedirect("/admin/jobs", "The job ran again.");
}

export async function deleteJob(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "jobs.run")) errorRedirect("/admin/jobs", "You cannot change the queue.");
  const id = str(formData, "id");
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) errorRedirect("/admin/jobs", "That job is already gone.");
  if (job.status === "RUNNING" || job.status === "PENDING") {
    errorRedirect("/admin/jobs", "Let a running or waiting job finish before removing it.");
  }
  await prisma.job.delete({ where: { id } });
  await audit(actor.id, "delete", "Job", id, job.type);
  noticeRedirect("/admin/jobs", "Job removed from the ledger.");
}

export async function deleteAudit(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "audit.write")) errorRedirect("/admin/audit", "You cannot remove audit entries.");
  const id = str(formData, "id");
  await prisma.auditLog.deleteMany({ where: { id } });
  noticeRedirect("/admin/audit", "Audit entry removed.");
}

export async function sendNotification(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "notifications.write")) return { error: "You cannot send notices." };
  const userId = str(formData, "userId");
  const title = clip(str(formData, "title"), 120);
  const body = clip(str(formData, "body"), 500);
  if (title.length < 2 || body.length < 2) return { error: "Write a title and a short message." };
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { error: "Choose a person who has an account." };
  const note = await prisma.notification.create({ data: { userId, title, body } });
  await audit(actor.id, "create", "Notification", note.id, user.email);
  noticeRedirect("/admin/notifications", `Notice sent to ${user.name}.`);
}

export async function deleteNotification(formData: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "notifications.write")) {
    errorRedirect("/admin/notifications", "You cannot remove notices.");
  }
  const id = str(formData, "id");
  await prisma.notification.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "Notification", id);
  noticeRedirect("/admin/notifications", "Notice removed.");
}
