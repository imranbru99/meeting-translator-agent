import type { SpeakerBlock } from "@/lib/minutes";

export function MinuteSheet({
  title,
  heldLabel,
  blocks,
  empty,
}: {
  title: string;
  heldLabel?: string;
  blocks: SpeakerBlock[];
  empty?: string;
}) {
  if (!blocks.length) {
    return (
      <p className="empty">
        {empty ?? "No speaker lines yet. Start a line with a name, a colon, and the words they said."}
      </p>
    );
  }
  return (
    <article className="sheet" aria-label={`Minutes for ${title}`}>
      <p className="kicker">Minutes</p>
      <h2 className="mt-2 text-3xl">{title}</h2>
      {heldLabel ? <p className="muted mt-1">{heldLabel}</p> : null}
      {blocks.map((block, index) => (
        <section className="sheet-block" key={`${block.speaker}-${index}`}>
          <div className="block-kicker">
            <span className="num">{String(index + 1).padStart(2, "0")}</span>
            <span className="speaker">{block.speaker}</span>
          </div>
          <h3 className="section-title">{block.header}</h3>
          <ol className="mt-2 grid list-none gap-3 p-0">
            {block.lines.map((line) => {
              const changed = line.swapped !== line.original;
              return (
                <li key={line.position}>
                  <p className="original">{line.original}</p>
                  <p className="swapped">
                    <span className="tag">{changed ? "Second wording" : "No glossary terms"}</span>
                    {line.swapped}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </article>
  );
}
