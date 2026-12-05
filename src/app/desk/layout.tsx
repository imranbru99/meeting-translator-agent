import { headers } from "next/headers";
import { DeskFrame } from "@/components/desk-frame";
import { requireDesk } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { minutesEnabled } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireDesk();
  const path = (await headers()).get("x-pathname") ?? "";
  const [unread, minutesOn] = await Promise.all([
    prisma.notification.count({ where: { userId: actor.id, read: false } }),
    minutesEnabled(),
  ]);
  return (
    <DeskFrame actor={actor} path={path} unread={unread} minutesOn={minutesOn}>
      {children}
    </DeskFrame>
  );
}
