export const siteName = "Linelight Minutes";

export const siteDescription =
  "Paste a transcript with speaker labels. A glossary swaps agreed terms into a second wording, and each speaker block is titled with the first sentence that person said.";

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

export const TIMEZONES = [
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dhaka",
  "Asia/Singapore",
  "Australia/Sydney",
  "UTC",
] as const;

export const CONTACT_STATUSES = ["NEW", "READ", "ARCHIVED"] as const;

export const MAINTAINER = {
  name: "Imran Ahmed",
  email: "me@imrandev.bd",
  github: "https://github.com/imranbru99",
} as const;
