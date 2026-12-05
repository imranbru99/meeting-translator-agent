import Link from "next/link";

export function Pager({
  page,
  hasNext,
  hrefFor,
}: {
  page: number;
  hasNext: boolean;
  hrefFor: (page: number) => string;
}) {
  if (page <= 1 && !hasNext) return null;
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? (
        <Link className="btn btn-ghost" href={hrefFor(page - 1)}>
          Previous
        </Link>
      ) : null}
      <span className="muted">Page {page}</span>
      {hasNext ? (
        <Link className="btn btn-ghost" href={hrefFor(page + 1)}>
          Next
        </Link>
      ) : null}
    </nav>
  );
}
