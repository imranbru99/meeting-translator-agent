import { clip } from "./text";

export type MinuteLineDraft = {
  speaker: string;
  original: string;
  swapped: string;
  position: number;
};

export type SpeakerBlock = {
  speaker: string;
  header: string;
  lines: MinuteLineDraft[];
};

const ABBREV = /^(Mr|Mrs|Ms|Dr|Jr|Sr|St|vs)$/;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchCase(source: string, target: string) {
  if (!target) return target;
  const upper = source.toLocaleUpperCase();
  const lower = source.toLocaleLowerCase();
  if (source === upper && source !== lower) return target.toLocaleUpperCase();
  const first = source.charAt(0);
  if (first && first.toLocaleUpperCase() === first && first.toLocaleLowerCase() !== first) {
    return target.charAt(0).toLocaleUpperCase() + target.slice(1);
  }
  return target;
}

export function firstSentence(text: string) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return "Untitled section";
  for (let index = 0; index < flat.length; index += 1) {
    const mark = flat[index];
    if (mark !== "." && mark !== "!" && mark !== "?") continue;
    const next = flat[index + 1];
    if (next !== undefined && next !== " ") continue;
    if (mark === ".") {
      const word = flat.slice(0, index).match(/([A-Za-z]+)$/);
      if (word && ABBREV.test(word[1])) continue;
    }
    return shorten(flat.slice(0, index + 1).trim());
  }
  return shorten(flat);
}

function shorten(value: string) {
  if (value.length <= 140) return value;
  return `${value.slice(0, 137).trimEnd()}…`;
}

export function parseTranscript(raw: string) {
  const lines: { speaker: string; original: string }[] = [];
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(/^([^:]{1,80}):\s*(.*)$/);
    if (match && match[1].trim() && match[2].trim()) {
      lines.push({
        speaker: match[1].trim().replace(/\s+/g, " "),
        original: match[2].trim().replace(/\s+/g, " "),
      });
      continue;
    }
    if (lines.length > 0) {
      const previous = lines[lines.length - 1];
      previous.original = `${previous.original} ${line}`.replace(/\s+/g, " ").trim();
      continue;
    }
    lines.push({ speaker: "Unlabeled", original: line.replace(/\s+/g, " ") });
  }
  return lines;
}

export function applyGlossary(text: string, terms: { source: string; target: string }[]) {
  const usable = terms
    .map((term) => ({
      source: term.source.trim().replace(/\s+/g, " "),
      target: term.target.replace(/\u0001/g, ""),
    }))
    .filter((term) => term.source.length > 0)
    .sort((a, b) => b.source.length - a.source.length);

  let output = text.replace(/\u0001/g, "");
  const replacements: string[] = [];

  for (const term of usable) {
    const body = term.source.split(" ").map(escapeRegExp).join("\\s+");
    const pattern = new RegExp(`(^|[^\\p{L}\\p{N}_])(${body})(?![\\p{L}\\p{N}_])`, "giu");
    output = output.replace(pattern, (_full, lead: string, match: string) => {
      const token = `\u0001${replacements.length}\u0001`;
      replacements.push(matchCase(match, term.target));
      return `${lead}${token}`;
    });
  }

  return output.replace(/\u0001(\d+)\u0001/g, (_token, index: string) => replacements[Number(index)] ?? "");
}

export function buildMinuteLines(raw: string, terms: { source: string; target: string }[]): MinuteLineDraft[] {
  return parseTranscript(raw).map((line, position) => {
    const original = clip(line.original, 4000);
    return {
      speaker: clip(line.speaker, 80),
      original,
      swapped: clip(applyGlossary(original, terms), 4000),
      position,
    };
  });
}

export function groupSpeakerBlocks(lines: MinuteLineDraft[]): SpeakerBlock[] {
  const blocks: SpeakerBlock[] = [];
  for (const line of lines) {
    const last = blocks[blocks.length - 1];
    if (last && last.speaker === line.speaker) {
      last.lines.push(line);
    } else {
      blocks.push({
        speaker: line.speaker,
        header: firstSentence(line.original),
        lines: [line],
      });
    }
  }
  return blocks;
}

export function linesWithHeaders(lines: MinuteLineDraft[]) {
  return groupSpeakerBlocks(lines).flatMap((block) =>
    block.lines.map((line) => ({ ...line, header: block.header })),
  );
}
