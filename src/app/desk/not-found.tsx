import Link from "next/link";

export default function DeskNotFound() {
  return (
    <div>
      <h1>That session is not on your desk.</h1>
      <p className="muted mt-3">It may belong to someone else, or the link is old.</p>
      <Link className="btn btn-primary mt-6" href="/desk/sessions">
        All sessions
      </Link>
    </div>
  );
}
