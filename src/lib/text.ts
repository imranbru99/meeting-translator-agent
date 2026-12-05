export function str(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function checked(form: FormData, key: string) {
  return form.get(key) === "on" || form.get(key) === "true";
}

export function clip(value: string, max: number) {
  return value.length > max ? value.slice(0, max) : value;
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return (slug || "post").slice(0, 80);
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 160;
}

export function roleNameOf(raw: string) {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 40);
}

export function settingKeyOf(raw: string) {
  const key = raw.trim();
  if (!/^[A-Za-z][A-Za-z0-9_.-]{0,60}$/.test(key)) return "";
  return key;
}

export function safeAssetUrl(raw: string) {
  const value = raw.trim();
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    return value.slice(0, 240);
  }
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString().slice(0, 240);
  } catch {
    return "";
  }
  return "";
}
