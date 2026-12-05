import Link from "next/link";
import { MinuteSheet } from "@/components/minute-sheet";
import { buildMinuteLines, groupSpeakerBlocks } from "@/lib/minutes";
import { prisma } from "@/lib/prisma";
import { SAMPLE_RAW, SAMPLE_TERMS, SAMPLE_TITLE } from "@/lib/sample";
import { siteDescription, siteName, siteUrl } from "@/lib/site";

export default async function HomePage() {
  const [quotes, plans] = await Promise.all([
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { createdAt: "asc" }, take: 2 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const blocks = groupSpeakerBlocks(buildMinuteLines(SAMPLE_RAW, [...SAMPLE_TERMS])).slice(0, 2);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: siteName,
    applicationCategory: "BusinessApplication",
    description: siteDescription,
    url: siteUrl(),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return (
    <div className="wrap grid gap-16 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div>
          <p className="kicker">Speaker sections, kept as they were said</p>
          <h1 className="display mt-3">The first sentence becomes the heading.</h1>
          <p className="mt-5 max-w-xl text-lg">
            Paste a transcript where each line starts with a name and a colon. Linelight groups a run of lines by
            that speaker, titles the block with the first sentence, and stores a second wording that only swaps
            glossary terms.
          </p>
          <div className="cluster mt-6">
            <Link className="btn btn-primary" href="/sample">
              Read a folio
            </Link>
            <Link className="btn btn-lilac" href="/method">
              See the three rules
            </Link>
          </div>
        </div>
        <MinuteSheet title={SAMPLE_TITLE} heldLabel="Northwharf Assembly · lighting review" blocks={blocks} />
      </section>
      <section className="steps">
        <article className="step">
          <b>01</b>
          <h2 className="mt-2 text-2xl">Paste</h2>
          <span>Name, colon, then the words. A following line without a colon stays with that speaker.</span>
        </article>
        <article className="step">
          <b>02</b>
          <h2 className="mt-2 text-2xl">Swap</h2>
          <span>The glossary replaces whole terms. The rest of the sentence is left in the original wording.</span>
        </article>
        <article className="step">
          <b>03</b>
          <h2 className="mt-2 text-2xl">Title</h2>
          <span>Each speaker block takes its header from the first sentence of the first line in that run.</span>
        </article>
      </section>
      {quotes[0] ? (
        <blockquote className="sheet">
          <p className="section-title text-2xl">“{quotes[0].quote}”</p>
          <footer className="muted mt-4">
            {quotes[0].name}, {quotes[0].role}
          </footer>
        </blockquote>
      ) : null}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2>Seats on the desk</h2>
          <Link href="/pricing">Full pricing</Link>
        </div>
        <div className="plans mt-4">
          {plans.map((plan) => (
            <article key={plan.id} className={plan.highlighted ? "plan highlight" : "plan"}>
              <p className="kicker" style={plan.highlighted ? { color: "#ddd6fe" } : undefined}>
                {plan.name}
              </p>
              <h3 className="mt-2 text-3xl">{plan.priceLabel}</h3>
              <p className="mt-2">{plan.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
