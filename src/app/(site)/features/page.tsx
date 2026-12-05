import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Product" };

const FEATURES = [
  {
    title: "Labeled paste",
    body: "A session stores the title, the time the room met, and the raw transcript. Lines are read as Name: text.",
  },
  {
    title: "Shared glossary",
    body: "Source and target live in one list. Longer phrases match before shorter words, and the match respects word boundaries.",
  },
  {
    title: "Second wording",
    body: "Each minute line keeps the original sentence and a swapped copy. Only glossary terms change. Nothing is sent to a translation service.",
  },
  {
    title: "Speaker blocks",
    body: "Consecutive lines from the same person form one section. When someone else speaks, a new block starts, even if the first person returns later.",
  },
  {
    title: "First-sentence headers",
    body: "The italic heading is the first sentence of the block, taken from the original line. Titles such as Dr. do not end the sentence early.",
  },
  {
    title: "MINUTES_BUILD",
    body: "Saving a session queues a job. The worker rewrites minute lines when the minutesEnabled setting is on.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="wrap grid gap-8 py-12">
      <div>
        <p className="kicker">Product</p>
        <h1 className="mt-3">A folio for what was said</h1>
        <p className="muted mt-4 max-w-2xl">
          Linelight does not hunt for tasks, owners, or due dates inside the transcript. The record is the speaker,
          the sentence they opened with, and the glossary line beside it.
        </p>
      </div>
      <div className="split-2">
        {FEATURES.map((feature) => (
          <article key={feature.title} className="card">
            <h2 className="text-2xl">{feature.title}</h2>
            <p className="mt-2">{feature.body}</p>
          </article>
        ))}
      </div>
      <p>
        <Link className="btn btn-primary" href="/method">
          Walk through the method
        </Link>
      </p>
    </div>
  );
}
