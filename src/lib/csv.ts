export function csvEscape(value: string) {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function toCsv(rows: string[][]) {
  const body = rows.map((row) => row.map(csvEscape).join(",")).join("\r\n");
  return `\uFEFF${body}`;
}

export function csvAttachment(filename: string) {
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80) || "lines.csv";
  return {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${safe}"`,
    "Cache-Control": "no-store",
  };
}
