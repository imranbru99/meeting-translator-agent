import type { Metadata } from "next";
import Link from "next/link";
import { EXPECTED_HEADERS, EXPECTED_SWAPPED } from "@/lib/sample";

export const metadata: Metadata = { title: "Method" };

export default function MethodPage() {
  return (
    <div className="wrap py-12">
      <p className="kicker">Method</p>
      <h1 className="mt-3">Three rules, applied in order</h1>
      <div className="prose">
        <p>
          The Northwharf lighting review is the worked example. Leila opens, Marco speaks twice in a row, Hana
          answers, and Leila closes. Those four turns become four sections because Marco’s two lines never leave
          his block, and Leila’s return starts a new one.
        </p>
        <h2>1. Read speaker lines</h2>
        <p>
          A line matches when it begins with a name of up to 80 characters, a colon, and the words. A wrapped line
          that has no colon continues the previous speaker. The first unlabeled line, if the paste starts without a
          name, is kept under Unlabeled so nothing silent disappears.
        </p>
        <h2>2. Swap glossary terms only</h2>
        <p>
          “east path” is longer than “path”, so the phrase is replaced first and the leftover word does not fire
          inside it. “meetings” and “pathway” are left alone. Capitals follow the word as it was spoken: Plaza
          becomes Explanada. The second line of Marco’s opening is:
        </p>
        <p>{EXPECTED_SWAPPED[1]}</p>
        <p>
          The sentence is still English around the swapped terms. That mix is the point. Linelight is a glossary,
          not a live translator, and it does not call out to one.
        </p>
        <h2>3. Title the block with the first sentence</h2>
        <p>
          Hana says two sentences in one line. Her section header stops at the first period: “{EXPECTED_HEADERS[2]}”
          The header is taken from the original wording, so the folio still reads in the language of the room.
          “Dr.” at the start of a sentence does not count as the end.
        </p>
        <p>The four headers on the sample folio are:</p>
        <ul>
          {EXPECTED_HEADERS.map((header) => (
            <li key={header}>{header}</li>
          ))}
        </ul>
        <p>
          <Link href="/sample">Open the full sample folio</Link> or <Link href="/register">paste your own</Link>.
        </p>
      </div>
    </div>
  );
}
