import { NextResponse } from "next/server";
import { getActor } from "@/lib/actor";
import { linesCsvResponse, sessionCsvName, sessionLinesCsv } from "@/lib/line-export";
import { loadReadableSession } from "@/lib/load-session";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const actor = await getActor();
  if (!actor) return NextResponse.redirect(new URL("/login", request.url));
  const { id } = await context.params;
  const session = await loadReadableSession(id, actor);
  if (!session) return new NextResponse("Not found", { status: 404 });
  return linesCsvResponse(sessionCsvName(session.title), sessionLinesCsv(session, session.lines));
}
