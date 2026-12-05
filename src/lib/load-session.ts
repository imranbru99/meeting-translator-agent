import { canReadSession } from "./access";
import type { Actor } from "./actor";
import { prisma } from "./prisma";

export async function loadReadableSession(id: string, actor: Actor) {
  const session = await prisma.session.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      lines: { orderBy: { position: "asc" } },
    },
  });
  if (!session || !canReadSession(actor, session.ownerId)) return null;
  return session;
}

export async function latestJobForSession(sessionId: string) {
  const jobs = await prisma.job.findMany({
    where: { type: "MINUTES_BUILD" },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return (
    jobs.find((job) => {
      try {
        return (JSON.parse(job.payload) as { sessionId?: string }).sessionId === sessionId;
      } catch {
        return false;
      }
    }) ?? null
  );
}
