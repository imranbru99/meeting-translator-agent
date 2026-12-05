"use client";

import { useState } from "react";
import { buildMinuteLines, groupSpeakerBlocks } from "@/lib/minutes";
import { MinuteSheet } from "./minute-sheet";

export function TranscriptEditor({
  terms,
  defaultTitle = "",
  defaultHeldAt = "",
  defaultRaw = "",
  paused = false,
}: {
  terms: { source: string; target: string }[];
  defaultTitle?: string;
  defaultHeldAt?: string;
  defaultRaw?: string;
  paused?: boolean;
}) {
  const [raw, setRaw] = useState(defaultRaw);
  const blocks = groupSpeakerBlocks(buildMinuteLines(raw, terms));
  return (
    <div className="editor-grid">
      <div className="grid gap-4">
        {paused ? (
          <p className="banner banner-ok">
            minutesEnabled is off. This preview is not stored until the flag is turned on.
          </p>
        ) : (
          <p className="muted text-sm">
            The preview uses the same rules as MINUTES_BUILD. Saving writes the lines.
          </p>
        )}
        <label className="field">
          <span>Title</span>
          <input name="title" defaultValue={defaultTitle} required minLength={2} maxLength={140} />
        </label>
        <label className="field">
          <span>Held</span>
          <input name="heldAt" type="datetime-local" defaultValue={defaultHeldAt} required />
        </label>
        <label className="field">
          <span>Transcript</span>
          <textarea
            name="rawText"
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            required
            spellCheck
            placeholder={"Leila Okonkwo: The plaza lighting plan is ready.\nMarco Voss: The budget still needs a line."}
          />
        </label>
      </div>
      <MinuteSheet title={defaultTitle || "Preview"} blocks={blocks} />
    </div>
  );
}
