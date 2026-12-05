import type { Metadata } from "next";
import { MinuteSheet } from "@/components/minute-sheet";
import { buildMinuteLines, groupSpeakerBlocks } from "@/lib/minutes";
import { SAMPLE_RAW, SAMPLE_TERMS, SAMPLE_TITLE } from "@/lib/sample";

export const metadata: Metadata = { title: "Sample folio" };

export default function SamplePage() {
  const blocks = groupSpeakerBlocks(buildMinuteLines(SAMPLE_RAW, [...SAMPLE_TERMS]));
  return (
    <div className="wrap grid gap-6 py-12">
      <div>
        <p className="kicker">Sample</p>
        <h1 className="mt-3">Northwharf lighting review</h1>
        <p className="muted mt-3 max-w-2xl">
          This folio is rendered by the same functions the MINUTES_BUILD job uses. The lilac band is the glossary
          swap. The italic line is the first sentence of that speaker’s block.
        </p>
      </div>
      <MinuteSheet title={SAMPLE_TITLE} heldLabel="Held 18 November 2026" blocks={blocks} />
      <section>
        <h2 className="text-2xl">Source paste</h2>
        <pre className="transcript mt-3">{SAMPLE_RAW}</pre>
      </section>
    </div>
  );
}
