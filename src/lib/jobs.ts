import { buildMinuteLines, groupSpeakerBlocks } from "./minutes";
import { prisma } from "./prisma";
import { minutesEnabled } from "./settings";

export const MINUTES_BUILD = "MINUTES_BUILD";

export type JobRunResult = { processed: number; done: number; failed: number };

type BuildPayload = { sessionId?: string };

export async function processPendingJobs(): Promise<JobRunResult> {
  const jobs = await prisma.job.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  let done = 0;
  let failed = 0;

  for (const job of jobs) {
    await prisma.job.update({
      where: { id: job.id },
      data: { status: "RUNNING", startedAt: new Date(), attempts: { increment: 1 } },
    });
    try {
      if (job.type !== MINUTES_BUILD) throw new Error(`Unknown job type ${job.type}`);
      await writeMinutes(JSON.parse(job.payload) as BuildPayload);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "DONE", finishedAt: new Date(), lastError: "" },
      });
      done += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "FAILED", finishedAt: new Date(), lastError: message },
      });
      failed += 1;
    }
  }

  return { processed: jobs.length, done, failed };
}

async function writeMinutes(payload: BuildPayload) {
  if (!payload.sessionId) throw new Error("MINUTES_BUILD payload is missing sessionId.");
  if (!(await minutesEnabled())) {
    throw new Error("minutesEnabled is off, so Linelight did not write minutes for this session.");
  }
  const session = await prisma.session.findUnique({ where: { id: payload.sessionId } });
  if (!session) throw new Error("Session not found.");
  const terms = await prisma.glossaryTerm.findMany({ orderBy: { source: "asc" } });
  const drafts = buildMinuteLines(session.rawText, terms);
  if (!drafts.length) {
    throw new Error("No speaker lines found. Start each line with a name, a colon, and the words they said.");
  }
  const blocks = groupSpeakerBlocks(drafts);
  await prisma.$transaction([
    prisma.minuteLine.deleteMany({ where: { sessionId: session.id } }),
    prisma.minuteLine.createMany({
      data: drafts.map((line) => ({
        sessionId: session.id,
        speaker: line.speaker,
        original: line.original,
        swapped: line.swapped,
        position: line.position,
      })),
    }),
    prisma.session.update({ where: { id: session.id }, data: { builtAt: new Date() } }),
    prisma.notification.create({
      data: {
        userId: session.ownerId,
        title: `Minutes ready: ${session.title}`,
        body: `${drafts.length} lines in ${blocks.length} speaker sections. The second wording only swaps glossary terms.`,
      },
    }),
  ]);
}

export async function enqueueMinutesBuild(sessionId: string, userId: string | null) {
  const pending = await prisma.job.findMany({
    where: { type: MINUTES_BUILD, status: { in: ["PENDING", "RUNNING"] } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  for (const job of pending) {
    try {
      const payload = JSON.parse(job.payload) as BuildPayload;
      if (payload.sessionId === sessionId) return job;
    } catch {
      // A broken payload should not block a fresh job.
    }
  }
  return prisma.job.create({
    data: {
      type: MINUTES_BUILD,
      payload: JSON.stringify({ sessionId }),
      status: "PENDING",
      userId,
    },
  });
}

export async function queueAllSessions(userId: string | null) {
  const sessions = await prisma.session.findMany({
    select: { id: true },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });
  for (const session of sessions) {
    await enqueueMinutesBuild(session.id, userId);
  }
  return sessions.length;
}
