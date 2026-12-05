"use client";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap py-16">
      <h1>The public page stalled.</h1>
      <p className="muted mt-3">Try again. The sample folio does not depend on a saved session.</p>
      <button className="btn btn-primary mt-6" type="button" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
