import { hash } from "bcryptjs";
import { enqueueMinutesBuild, processPendingJobs } from "../src/lib/jobs";
import { groupSpeakerBlocks } from "../src/lib/minutes";
import { PERMISSIONS, ROLE_GRANTS } from "../src/lib/permissions";
import { prisma } from "../src/lib/prisma";
import { EXPECTED_HEADERS, EXPECTED_SWAPPED, SAMPLE_RAW, SAMPLE_TERMS, SAMPLE_TITLE, assertSampleMinutes } from "../src/lib/sample";

async function wipe() {
  await prisma.minuteLine.deleteMany();
  await prisma.job.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.session.deleteMany();
  await prisma.glossaryTerm.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();
}

const termNotes: Record<string, string> = {
  meeting: "The convened room, swapped on the second wording.",
  budget: "The money figure the committee is allowed to spend.",
  client: "The outside party reviewing the work.",
  quarter: "The three-month planning window.",
  proposal: "The written offer that follows the room.",
  deadline: "The date the east work has to be done.",
  lighting: "The fixtures under discussion, not the product name.",
  plaza: "The open ground at Northwharf.",
  path: "A walkway, matched only as a whole word.",
  "east path": "The harbor walk along the east edge. It replaces before the shorter word path.",
  invoice: "A bill, ready if a later session mentions one.",
  agenda: "The running order of a room.",
};

async function main() {
  assertSampleMinutes();
  await wipe();

  const permissionIds = new Map<string, string>();
  for (const permission of PERMISSIONS) {
    const row = await prisma.permission.create({ data: permission });
    permissionIds.set(permission.key, row.id);
  }

  const roleCopy = {
    ADMIN: "Full care of the desk, including roles and removing accounts.",
    STAFF: "Tends sessions, the glossary, and the queue. Cannot change roles or delete users.",
    USER: "Pastes transcripts they own and reads the shared glossary.",
  } as const;

  const roles = new Map<string, string>();
  for (const name of ["ADMIN", "STAFF", "USER"] as const) {
    const role = await prisma.role.create({ data: { name, description: roleCopy[name] } });
    roles.set(name, role.id);
    await prisma.rolePermission.createMany({
      data: ROLE_GRANTS[name].map((key) => ({
        roleId: role.id,
        permissionId: permissionIds.get(key)!,
      })),
    });
  }

  const [adminHash, staffHash, userHash] = await Promise.all([
    hash("Admin12345!", 10),
    hash("Staff12345!", 10),
    hash("User12345!", 10),
  ]);

  const leila = await prisma.user.create({
    data: {
      name: "Leila Okonkwo",
      email: "admin@linelight.test",
      passwordHash: adminHash,
      roleId: roles.get("ADMIN")!,
      timezone: "America/New_York",
      bio: "Keeps the Northwharf glossary honest and the minutes flag switched with intent.",
    },
  });
  const marco = await prisma.user.create({
    data: {
      name: "Marco Voss",
      email: "staff@linelight.test",
      passwordHash: staffHash,
      roleId: roles.get("STAFF")!,
      timezone: "America/Chicago",
      bio: "Files harbor transcripts and checks that a swapped term still sits inside the original sentence.",
    },
  });
  const hana = await prisma.user.create({
    data: {
      name: "Hana Iqbal",
      email: "user@linelight.test",
      passwordHash: userHash,
      roleId: roles.get("USER")!,
      timezone: "Asia/Dhaka",
      bio: "Pastes the lighting review and reads each speaker section before she sends the proposal.",
    },
  });

  const glossary = [
    ...SAMPLE_TERMS.map((term) => ({ ...term })),
    { source: "invoice", target: "factura" },
    { source: "agenda", target: "orden del día" },
  ];
  for (const term of glossary) {
    await prisma.glossaryTerm.create({
      data: {
        source: term.source,
        target: term.target,
        note: termNotes[term.source] ?? "",
        ownerId: leila.id,
      },
    });
  }

  await prisma.setting.createMany({
    data: [
      { key: "minutesEnabled", value: "true" },
      { key: "siteName", value: "Linelight Minutes" },
      { key: "supportEmail", value: "me@imrandev.bd" },
      { key: "orgName", value: "Linelight" },
    ],
  });

  const session = await prisma.session.create({
    data: {
      title: SAMPLE_TITLE,
      heldAt: new Date(Date.UTC(2026, 10, 18, 21, 30, 0)),
      rawText: SAMPLE_RAW,
      ownerId: hana.id,
    },
  });
  await enqueueMinutesBuild(session.id, hana.id);
  const result = await processPendingJobs();
  if (result.done !== 1 || result.failed !== 0) {
    throw new Error(`Seed job did not finish cleanly: ${JSON.stringify(result)}`);
  }

  const lines = await prisma.minuteLine.findMany({
    where: { sessionId: session.id },
    orderBy: { position: "asc" },
  });
  if (lines.length !== EXPECTED_SWAPPED.length) {
    throw new Error(`Expected ${EXPECTED_SWAPPED.length} stored lines, found ${lines.length}`);
  }
  lines.forEach((line, index) => {
    if (line.swapped !== EXPECTED_SWAPPED[index]) {
      throw new Error(`Stored line ${index} is "${line.swapped}"`);
    }
  });
  const headers = groupSpeakerBlocks(lines).map((block) => block.header);
  if (headers.join("\n") !== EXPECTED_HEADERS.join("\n")) {
    throw new Error(`Headers drifted:\n${headers.join("\n")}`);
  }
  const built = await prisma.session.findUnique({ where: { id: session.id } });
  if (!built?.builtAt) throw new Error("builtAt was not set");

  const staff = await prisma.role.findUnique({
    where: { name: "STAFF" },
    include: { permissions: { include: { permission: true } } },
  });
  const staffKeys = new Set(staff?.permissions.map((row) => row.permission.key));
  if (staffKeys.has("roles.write") || staffKeys.has("users.delete")) {
    throw new Error("STAFF must not edit roles or delete users");
  }

  await prisma.notification.createMany({
    data: [
      {
        userId: leila.id,
        title: "Northwharf review is on the desk",
        body: "Hana’s lighting transcript has minute lines. The second wording only swaps glossary terms.",
      },
      {
        userId: marco.id,
        title: "Glossary phrase is live",
        body: "east path now swaps as a phrase, ahead of the shorter word path.",
        read: true,
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      { userId: leila.id, action: "seed", entity: "GlossaryTerm", meta: `${glossary.length} terms` },
      { userId: hana.id, action: "create", entity: "Session", entityId: session.id, meta: SAMPLE_TITLE },
      { userId: hana.id, action: "build", entity: "Job", meta: "MINUTES_BUILD" },
    ],
  });

  await prisma.blogPost.create({
    data: {
      slug: "first-sentence-is-the-heading",
      title: "The first sentence is the heading",
      excerpt: "A speaker block is titled with the opening sentence, not with a label someone added later.",
      published: true,
      publishedAt: new Date(Date.UTC(2026, 10, 2, 15, 0, 0)),
      authorId: leila.id,
      content: `A minutes sheet often invents a label the room never said. Linelight refuses that. When Marco speaks twice in a row, those lines stay one section, and the italic heading is the first sentence of the first line.

## What ends a sentence

A period, question mark, or exclamation mark ends the header when a space or the end of the line follows. Dr. at the start of a name does not. The rest of a long turn stays in the line list under that heading.

## What does not become a heading

Linelight does not look for owners, dates, or task words. If the first sentence is about the lighting plan, the section is about the lighting plan, because that is what was said.`,
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "a-glossary-is-not-a-translator",
      title: "A glossary is not a translator",
      excerpt: "The second wording replaces agreed terms and leaves the rest of the sentence in the original language.",
      published: true,
      publishedAt: new Date(Date.UTC(2026, 10, 9, 15, 0, 0)),
      authorId: marco.id,
      content: `People ask for the lilac line to become a full translation. It will not. The glossary has a source and a target. MINUTES_BUILD walks each original line and swaps those terms only.

## Why the line looks mixed

“The budget still needs a line for the deadline on the east path” keeps its English frame. Budget, deadline, and east path move to the house wording. The words between them stay. That mix is how a reader can see exactly what changed.

## What is protected

meetings does not match meeting. pathway does not match path. A longer phrase is applied before a shorter word, so east path is one swap, not two.`,
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "titles-inside-a-name",
      title: "Titles inside a speaker name",
      excerpt: "A draft note on Dr. and other short titles, not yet on the public journal.",
      published: false,
      authorId: leila.id,
      content: `This note is still a draft. Speaker names stay on the left of the first colon, so Dr. Shah: The budget is ready. keeps Dr. Shah as the speaker. The header rule separately refuses to stop on Dr. when it appears inside the spoken sentence.`,
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Nia Pell",
        role: "Facilities lead, Northwharf Assembly",
        quote: "I can see Marco’s two lines under the sentence he actually opened with. The lilac line shows the house words without rewriting him.",
        published: true,
      },
      {
        name: "Owen Briggs",
        role: "Clerk, harbor committee",
        quote: "We paste the labeled transcript after the room empties. The folio is grouped by speaker before I leave the building.",
        published: true,
      },
      {
        name: "Sara Mendel",
        role: "Studio producer",
        quote: "The second wording is honest about being a swap. I would not trust a line that pretended to translate the whole sentence.",
        published: true,
      },
      {
        name: "Imani Cole",
        role: "Archive volunteer",
        quote: "Held back until Imani has read the folio beside the recording.",
        published: false,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Folio",
        priceLabel: "$0",
        description: "One member seat for people who paste their own rooms.",
        features: "Your own sessions\nShared glossary, read only\nSpeaker sections and first-sentence headers\nSecond wording by term swap",
        sortOrder: 1,
      },
      {
        name: "Studio",
        priceLabel: "$36 / month",
        description: "The shared desk for a small staff who keep one glossary.",
        features: "Everything in Folio\nGlossary editing\nCSV of minute lines\nJob queue for MINUTES_BUILD",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Assembly",
        priceLabel: "$90 / month",
        description: "Roles, audit, and the flag that pauses minutes for the whole workspace.",
        features: "Everything in Studio\nRoles and permissions\nAudit log\nminutesEnabled control\nNotices across the desk",
        sortOrder: 3,
      },
    ],
  });

  await prisma.contactMessage.createMany({
    data: [
      {
        name: "Owen Briggs",
        email: "owen.briggs@harbor.example",
        subject: "Does the second line translate?",
        message: "Our clerk team wants to know if the lilac line translates the whole sentence or only the words in the glossary. We do not want a machine translation of the room.",
        status: "READ",
      },
      {
        name: "Priya Raman",
        email: "priya.raman@northwharf.example",
        subject: "CSV for the lighting review",
        message: "Please confirm the export includes the speaker, the original line, the swapped line, and the section header. We file that sheet with the plaza drawings.",
        status: "NEW",
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        filename: "mark.svg",
        mimeType: "image/svg+xml",
        url: "/mark.svg",
        alt: "Indigo square with a single lilac line",
        userId: leila.id,
      },
      {
        filename: "northwharf-folio.txt",
        mimeType: "text/plain",
        url: "/sample",
        alt: "Link to the public sample folio for the lighting review",
        userId: marco.id,
      },
    ],
  });

  console.log(`Seeded ${SAMPLE_TITLE} with ${lines.length} lines and ${glossary.length} glossary terms.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
