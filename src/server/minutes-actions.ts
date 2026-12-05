"use server";

import { audit } from "@/lib/audit";
import { canDeleteSession, canWriteSession } from "@/lib/access";
import { hasPermission, requireActor } from "@/lib/actor";
import type { FormState } from "@/lib/forms";
import { parseHeldAt } from "@/lib/format";
import { errorRedirect, noticeRedirect } from "@/lib/http";
import { enqueueMinutesBuild, processPendingJobs, queueAllSessions } from "@/lib/jobs";
import { parseTranscript } from "@/lib/minutes";
import { prisma } from "@/lib/prisma";
import { minutesEnabled } from "@/lib/settings";
import { clip, str } from "@/lib/text";

function areaOf(formData: FormData) {
  return str(formData, "area") === "admin" ? "admin" : "desk";
}

async function ownerFromForm(actorId: string, formData: FormData, canAssign: boolean) {
  if (!canAssign) return actorId;
  const requested = str(formData, "ownerId");
  if (!requested) return actorId;
  const owner = await prisma.user.findUnique({ where: { id: requested } });
  return owner?.id ?? null;
}

export async function saveSession(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "sessions.write")) return { error: "You cannot edit sessions." };
  const id = str(formData, "id");
  const title = clip(str(formData, "title"), 140);
  const heldAt = parseHeldAt(str(formData, "heldAt"));
  const rawText = str(formData, "rawText");
  const area = areaOf(formData);
  if (title.length < 2) return { error: "Give the session a title." };
  if (!heldAt) return { error: "Choose the date and time the session was held." };
  if (rawText.length < 3) return { error: "Paste the transcript." };
  if (rawText.length > 100_000) return { error: "That transcript is too long to store." };
  if (!parseTranscript(rawText).length) {
    return { error: "No speaker lines found. Start each line with a name, a colon, and the words they said." };
  }

  const canAssign = hasPermission(actor, "users.read");
  const ownerId = await ownerFromForm(actor.id, formData, canAssign);
  if (!ownerId) return { error: "Choose a person who has an account." };

  let sessionId = id;
  if (id) {
    const existing = await prisma.session.findUnique({ where: { id } });
    if (!existing || !canWriteSession(actor, existing.ownerId)) {
      return { error: "That session is not yours to edit." };
    }
    await prisma.session.update({
      where: { id },
      data: { title, heldAt, rawText, ownerId: canAssign ? ownerId : existing.ownerId },
    });
  } else {
    const created = await prisma.session.create({
      data: { title, heldAt, rawText, ownerId },
    });
    sessionId = created.id;
  }

  await audit(actor.id, id ? "update" : "create", "Session", sessionId, title);
  const destination = `/${area}/sessions/${sessionId}`;
  if (!(await minutesEnabled())) {
    noticeRedirect(
      destination,
      "Transcript saved. Minutes stay unwritten while minutesEnabled is off.",
    );
  }
  const job = await enqueueMinutesBuild(sessionId, actor.id);
  await processPendingJobs();
  const finished = await prisma.job.findUnique({ where: { id: job.id } });
  if (finished?.status === "FAILED") {
    errorRedirect(destination, finished.lastError || "Minutes could not be written.");
  }
  noticeRedirect(destination, "Minutes are written from the speaker lines.");
}

export async function deleteSession(formData: FormData) {
  const actor = await requireActor();
  const id = str(formData, "id");
  const area = areaOf(formData);
  const existing = await prisma.session.findUnique({ where: { id } });
  if (!existing || !canDeleteSession(actor, existing.ownerId)) {
    errorRedirect(`/${area}/sessions`, "You cannot delete that session.");
  }
  await prisma.session.delete({ where: { id } });
  await audit(actor.id, "delete", "Session", id, existing.title);
  noticeRedirect(`/${area}/sessions`, "Session deleted.");
}

export async function rebuildSession(formData: FormData) {
  const actor = await requireActor();
  const id = str(formData, "id");
  const area = areaOf(formData);
  const existing = await prisma.session.findUnique({ where: { id } });
  if (!existing || !canWriteSession(actor, existing.ownerId)) {
    errorRedirect(`/${area}/sessions`, "You cannot rebuild that session.");
  }
  if (!hasPermission(actor, "jobs.run") && existing.ownerId !== actor.id) {
    errorRedirect(`/${area}/sessions/${id}`, "You cannot rebuild that session.");
  }
  if (!(await minutesEnabled())) {
    errorRedirect(`/${area}/sessions/${id}`, "minutesEnabled is off, so minutes were not rewritten.");
  }
  const job = await enqueueMinutesBuild(id, actor.id);
  await processPendingJobs();
  const finished = await prisma.job.findUnique({ where: { id: job.id } });
  await audit(actor.id, "rebuild", "Session", id, existing.title);
  if (finished?.status === "FAILED") {
    errorRedirect(`/${area}/sessions/${id}`, finished.lastError || "Minutes could not be written.");
  }
  noticeRedirect(`/${area}/sessions/${id}/minutes`, "Speaker sections were written again.");
}

function normalizeSource(raw: string) {
  return raw.toLowerCase().replace(/\s+/g, " ").trim();
}

export async function saveGlossaryTerm(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "glossary.write")) return { error: "You cannot edit the glossary." };
  const id = str(formData, "id");
  const source = normalizeSource(str(formData, "source"));
  const target = str(formData, "target").replace(/\s+/g, " ").trim();
  const note = clip(str(formData, "note"), 240);
  const area = areaOf(formData);
  if (source.length < 2 || source.length > 80) return { error: "The source term needs 2 to 80 characters." };
  if (/[:\n]/.test(source)) return { error: "Keep the source term on one line, without a colon." };
  if (target.length < 1 || target.length > 120) return { error: "The second wording needs 1 to 120 characters." };
  if (source === target.toLowerCase()) return { error: "The source and the second wording are the same." };

  const clash = await prisma.glossaryTerm.findUnique({ where: { source } });
  if (clash && clash.id !== id) return { error: "That source term is already in the glossary." };

  let termId = id;
  if (id) {
    const existing = await prisma.glossaryTerm.findUnique({ where: { id } });
    if (!existing) return { error: "That term is no longer in the glossary." };
    await prisma.glossaryTerm.update({ where: { id }, data: { source, target, note } });
  } else {
    const created = await prisma.glossaryTerm.create({
      data: { source, target, note, ownerId: actor.id },
    });
    termId = created.id;
  }
  await audit(actor.id, id ? "update" : "create", "GlossaryTerm", termId, `${source} -> ${target}`);
  const queued = await refreshGlossary(actor.id);
  const destination = `/${area}/glossary/${termId}`;
  noticeRedirect(
    destination,
    queued
      ? "Term saved. Sessions were queued for MINUTES_BUILD."
      : "Term saved. Minutes stay as they are while minutesEnabled is off.",
  );
}

export async function deleteGlossaryTerm(formData: FormData) {
  const actor = await requireActor();
  const area = areaOf(formData);
  if (!hasPermission(actor, "glossary.write")) {
    errorRedirect(`/${area}/glossary`, "You cannot edit the glossary.");
  }
  const id = str(formData, "id");
  const existing = await prisma.glossaryTerm.findUnique({ where: { id } });
  if (!existing) errorRedirect(`/${area}/glossary`, "That term is already gone.");
  await prisma.glossaryTerm.delete({ where: { id } });
  await audit(actor.id, "delete", "GlossaryTerm", id, existing.source);
  await refreshGlossary(actor.id);
  noticeRedirect(`/${area}/glossary`, `Removed “${existing.source}” and queued a fresh minutes build.`);
}

async function refreshGlossary(userId: string) {
  if (!(await minutesEnabled())) return false;
  await queueAllSessions(userId);
  await processPendingJobs();
  return true;
}
