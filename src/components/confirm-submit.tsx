"use client";

export function ConfirmSubmit({
  label,
  message,
  tone = "danger",
}: {
  label: string;
  message: string;
  tone?: "danger" | "ghost" | "lilac";
}) {
  const toneClass = tone === "lilac" ? "btn btn-lilac" : tone === "ghost" ? "btn btn-ghost" : "btn btn-danger";
  return (
    <button
      className={toneClass}
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {label}
    </button>
  );
}
