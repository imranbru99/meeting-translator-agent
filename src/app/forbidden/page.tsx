import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not allowed", robots: { index: false } };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap py-16">
      <p className="kicker">Not allowed</p>
      <h1 className="mt-3">This account cannot open that page.</h1>
      <p className="muted mt-3 max-w-xl">
        Members stay on the desk. Staff can use the ledger, and they still cannot edit roles or delete users.
      </p>
      <div className="cluster mt-6">
        <Link className="btn btn-primary" href="/desk">
          Go to the desk
        </Link>
        <Link className="btn btn-ghost" href="/">
          Home
        </Link>
      </div>
    </main>
  );
}