import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap py-16">
      <p className="kicker">Missing folio</p>
      <h1 className="mt-3">That page is not on the desk.</h1>
      <p className="muted mt-3 max-w-xl">
        The address does not match a public page, a session, or a ledger screen.
      </p>
      <Link className="btn btn-primary mt-6" href="/">
        Back to Linelight
      </Link>
    </main>
  );
}
