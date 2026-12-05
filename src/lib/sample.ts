import { applyGlossary, buildMinuteLines, firstSentence, groupSpeakerBlocks, parseTranscript } from "./minutes";

export const SAMPLE_TITLE = "Northwharf lighting review";

export const SAMPLE_TERMS = [
  { source: "meeting", target: "reunión" },
  { source: "budget", target: "presupuesto" },
  { source: "client", target: "cliente" },
  { source: "quarter", target: "trimestre" },
  { source: "proposal", target: "propuesta" },
  { source: "deadline", target: "fecha límite" },
  { source: "lighting", target: "iluminación" },
  { source: "plaza", target: "explanada" },
  { source: "path", target: "sendero" },
  { source: "east path", target: "sendero este" },
] as const;

export const SAMPLE_RAW = `Leila Okonkwo: The plaza lighting plan is ready for the client review this quarter.
Marco Voss: The budget still needs a line for the deadline on the east path.
Marco Voss: I can revise the lighting counts before the meeting ends.
Hana Iqbal: I will send the proposal after the meeting. The client can compare the quarter numbers on Friday.
Leila Okonkwo: Please keep the budget under the cap we agreed in the last meeting.`;

export const EXPECTED_SWAPPED = [
  "The explanada iluminación plan is ready for the cliente review this trimestre.",
  "The presupuesto still needs a line for the fecha límite on the sendero este.",
  "I can revise the iluminación counts before the reunión ends.",
  "I will send the propuesta after the reunión. The cliente can compare the trimestre numbers on Friday.",
  "Please keep the presupuesto under the cap we agreed in the last reunión.",
];

export const EXPECTED_HEADERS = [
  "The plaza lighting plan is ready for the client review this quarter.",
  "The budget still needs a line for the deadline on the east path.",
  "I will send the proposal after the meeting.",
  "Please keep the budget under the cap we agreed in the last meeting.",
];

export function assertSampleMinutes() {
  const problems: string[] = [];
  const lines = buildMinuteLines(SAMPLE_RAW, [...SAMPLE_TERMS]);
  if (lines.length !== EXPECTED_SWAPPED.length) {
    problems.push(`expected ${EXPECTED_SWAPPED.length} lines, got ${lines.length}`);
  }
  lines.forEach((line, index) => {
    if (line.swapped !== EXPECTED_SWAPPED[index]) {
      problems.push(`line ${index} swapped as "${line.swapped}"`);
    }
    if (line.position !== index) problems.push(`line ${index} position is ${line.position}`);
  });
  const blocks = groupSpeakerBlocks(lines);
  if (blocks.map((block) => block.speaker).join("|") !== "Leila Okonkwo|Marco Voss|Hana Iqbal|Leila Okonkwo") {
    problems.push(`speakers grouped as ${blocks.map((block) => block.speaker).join("|")}`);
  }
  if (blocks[1]?.lines.length !== 2) problems.push("Marco's consecutive lines should stay one block");
  blocks.forEach((block, index) => {
    if (block.header !== EXPECTED_HEADERS[index]) problems.push(`header ${index} is "${block.header}"`);
  });
  const continued = parseTranscript("Ada: Hello there.\nstill talking.");
  if (continued.length !== 1 || continued[0]?.original !== "Hello there. still talking.") {
    problems.push("a line without a colon should continue the previous speaker");
  }
  const titled = firstSentence("Dr. Shah brought the budget. The client agreed.");
  if (titled !== "Dr. Shah brought the budget.") problems.push(`abbreviation header became "${titled}"`);
  const untouched = applyGlossary("The meetings stay on the pathway.", [...SAMPLE_TERMS]);
  if (untouched !== "The meetings stay on the pathway.") problems.push(`boundary swap became "${untouched}"`);
  const cased = applyGlossary("Plaza lighting.", [{ source: "plaza", target: "explanada" }]);
  if (cased !== "Explanada lighting.") problems.push(`case swap became "${cased}"`);
  if (problems.length) throw new Error(problems.join("\n"));
}
