import type { Metadata } from "next";
import Link from "next/link";
import { MAINTAINER } from "@/lib/site";

export const metadata: Metadata = { title: "Server problem", robots: { index: false } };

export default function ServerErrorPage() {
  return (
    <div className="wrap py-16">
      <p className="kicker">Server</p>
      <h1 className="mt-3">The desk hit a server problem</h1>
      <div className="prose">
        <p>
          If the save finished, the transcript is still on the session. A failed MINUTES_BUILD leaves an error on
          the job and does not invent lines. Turn minutes back on from settings if the flag was the cause, then
          rebuild.
        </p>
        <p>
          Write to <a href={`mailto:${MAINTAINER.email}`}>{MAINTAINER.email}</a> if the database file itself will
          not open.
        </p>
      </div>
      <div className="cluster mt-6">
        <Link className="btn btn-primary" href="/desk">
          Desk
        </Link>
        <Link className="btn btn-ghost" href="/">
          Home
        </Link>
      </div>
    </div>
  );
}
