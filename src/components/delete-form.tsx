import { ConfirmSubmit } from "./confirm-submit";

export function DeleteForm({
  action,
  id,
  message,
  label,
  hidden,
  tone,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  message: string;
  label: string;
  hidden?: Record<string, string>;
  tone?: "danger" | "ghost" | "lilac";
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {hidden
        ? Object.entries(hidden).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))
        : null}
      <ConfirmSubmit label={label} message={message} tone={tone} />
    </form>
  );
}
