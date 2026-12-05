import type { Metadata } from "next";

export const metadata: Metadata = { title: "FAQ" };

const ITEMS = [
  {
    q: "Does the second line translate the sentence?",
    a: "No. It replaces glossary terms and leaves every other word as it was spoken. “The budget still needs a line” becomes a mixed line, not a Spanish sentence.",
  },
  {
    q: "What counts as a speaker line?",
    a: "A name, a colon, and the words. Names may include spaces. A colon inside the spoken words is fine because only the first colon splits the speaker from the text.",
  },
  {
    q: "How is the section header chosen?",
    a: "Consecutive lines from the same speaker form a block. The header is the first sentence of the first line in that block, read from the original wording.",
  },
  {
    q: "What does minutesEnabled do?",
    a: "It is a workspace setting. When it is false, transcripts still save, and the MINUTES_BUILD job refuses to write lines until an editor turns it back on.",
  },
  {
    q: "Can staff delete users or edit roles?",
    a: "No. Those two permissions stay with the admin role. Staff can still tend sessions, the glossary, the queue, and the public pages.",
  },
  {
    q: "Are the sample people real?",
    a: "Leila, Marco, and Hana are seeded accounts for the Northwharf lighting review. The maintainer is Imran Ahmed.",
  },
];

export default function FaqPage() {
  return (
    <div className="wrap grid gap-6 py-12">
      <div>
        <p className="kicker">FAQ</p>
        <h1 className="mt-3">Questions the desk already answers</h1>
      </div>
      {ITEMS.map((item) => (
        <article key={item.q} className="card">
          <h2 className="text-2xl">{item.q}</h2>
          <p className="mt-2">{item.a}</p>
        </article>
      ))}
    </div>
  );
}
