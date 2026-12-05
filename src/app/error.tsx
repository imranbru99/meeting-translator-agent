"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap py-16">
      <p className="kicker">Page problem</p>
      <h1 className="mt-3">This page could not be shown.</h1>
      <p className="muted mt-3 max-w-xl">
        Try it again. If a transcript was already saved, it is still on the session.
      </p>
      <button className="btn btn-primary mt-6" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
