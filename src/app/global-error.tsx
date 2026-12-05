"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#fff", color: "#312e81", fontFamily: "Georgia, serif", padding: "4rem 1.5rem" }}>
        <h1 style={{ fontWeight: 500 }}>Linelight could not open.</h1>
        <p>Refresh the page. The indigo rail will return with the desk.</p>
        <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", background: "#312e81", color: "#fff", border: 0, borderRadius: 999, padding: "0.6rem 1rem" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
