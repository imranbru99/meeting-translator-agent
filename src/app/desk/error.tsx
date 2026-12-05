"use client";

export default function DeskError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div>
      <h1>The desk could not load this view.</h1>
      <button className="btn btn-primary mt-6" type="button" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
