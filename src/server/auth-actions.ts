"use server";

import { compare, hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";
import { getActor } from "@/lib/actor";
import type { FormState } from "@/lib/forms";
import { safeInternalPath } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clearSessionCookie, setSessionCookie, signSession } from "@/lib/session";
import { clip, isEmail, str } from "@/lib/text";

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  const next = safeInternalPath(str(formData, "next"), "");
  if (!isEmail(email) || !password) return { error: "Enter the email and password for your account." };

  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: { include: { permissions: { include: { permission: true } } } } },
  });
  if (!user || !(await compare(password, user.passwordHash))) {
    return { error: "Email or password does not match." };
  }

  const permissions = new Set(user.role.permissions.map((row) => row.permission.key));
  await setSessionCookie(
    await signSession({ sub: user.id, email: user.email, role: user.role.name, name: user.name }),
  );
  await audit(user.id, "login", "User", user.id);

  let destination = permissions.has("admin.access") ? "/admin" : "/desk";
  if (next.startsWith("/desk") && permissions.has("desk.access")) destination = next;
  if (next.startsWith("/admin") && permissions.has("admin.access")) destination = next;
  redirect(destination);
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = clip(str(formData, "name"), 80);
  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  if (name.length < 2) return { error: "Tell us the name that should appear when you speak in a transcript." };
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Use at least 8 characters." };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "An account with that email already exists." };
  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) return { error: "The desk is not ready for new accounts yet." };

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hash(password, 10),
      roleId: role.id,
      notifications: {
        create: {
          title: "Welcome to Linelight",
          body: "Paste a transcript with speaker labels. The glossary swaps terms, and each speaker block is titled with its first sentence.",
        },
      },
    },
  });
  await setSessionCookie(
    await signSession({ sub: user.id, email: user.email, role: "USER", name: user.name }),
  );
  await audit(user.id, "register", "User", user.id);
  redirect("/desk");
}

export async function logout() {
  const actor = await getActor();
  if (actor) await audit(actor.id, "logout", "User", actor.id);
  await clearSessionCookie();
  redirect("/");
}
