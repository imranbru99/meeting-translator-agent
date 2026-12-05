import { prisma } from "./prisma";

export const PROTECTED_SETTINGS = ["minutesEnabled", "siteName", "supportEmail", "orgName"] as const;

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function minutesEnabled() {
  const value = (await getSetting("minutesEnabled", "true")).trim().toLowerCase();
  return value === "true" || value === "1" || value === "yes";
}
