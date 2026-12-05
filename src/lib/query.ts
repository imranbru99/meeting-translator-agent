export type Query = Record<string, string | string[] | undefined>;

export function one(query: Query, key: string) {
  const value = query[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export function pageNumber(raw: string) {
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) return 1;
  return Math.min(value, 500);
}

export function pageHref(base: string, page: number, extra?: Record<string, string>) {
  const params = new URLSearchParams();
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      if (value) params.set(key, value);
    }
  }
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `${base}?${search}` : base;
}
