import { NextResponse } from "next/server";
import { getActor, hasPermission } from "@/lib/actor";
import { toCsv } from "@/lib/csv";
import { linesCsvResponse } from "@/lib/line-export";
import { linesWithHeaders } from "@/lib/minutes";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const actor = await getActor();
  if (!actor) return NextResponse.redirect(new URL("/login", request.url));
  if (!hasPermission(actor, "export.lines")) return new NextResponse("Forbidden", { status: 403 });
  const sessions = await prisma.session.findMany({
    include: { lines: { orderBy: { position: "asc" } } },
    orderBy: { heldAt: "desc" },
    take: 500,
  });
  const rows: string[][] = [
    ["sessionTitle", "heldAt", "position", "speaker", "sectionHeader", "original", "swapped"],
  ];
  for (const session of sessions) {
    for (const line of linesWithHeaders(session.lines)) {
      rows.push([
        session.title,
        session.heldAt.toISOString(),
        String(line.position + 1),
        line.speaker,
        line.header,
        line.original,
        line.swapped,
      ]);
    }
  }
  return linesCsvResponse("linelight-lines.csv", toCsv(rows));
}
