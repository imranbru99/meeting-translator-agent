import { NextResponse } from "next/server";
import { csvAttachment, toCsv } from "./csv";
import { linesWithHeaders, type MinuteLineDraft } from "./minutes";
import { slugify } from "./text";

export function sessionLinesCsv(
  session: { title: string; heldAt: Date },
  lines: MinuteLineDraft[],
) {
  const rows: string[][] = [
    ["sessionTitle", "heldAt", "position", "speaker", "sectionHeader", "original", "swapped"],
  ];
  for (const line of linesWithHeaders(lines)) {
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
  return toCsv(rows);
}

export function linesCsvResponse(filename: string, body: string) {
  return new NextResponse(body, { headers: csvAttachment(filename) });
}

export function sessionCsvName(title: string) {
  return `linelight-${slugify(title).slice(0, 42) || "session"}-lines.csv`;
}
