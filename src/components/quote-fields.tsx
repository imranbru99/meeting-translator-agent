export function QuoteFields({
  name = "",
  role = "",
  quote = "",
  published = true,
}: {
  name?: string;
  role?: string;
  quote?: string;
  published?: boolean;
}) {
  return (
    <>
      <label className="field">
        <span>Name</span>
        <input name="name" defaultValue={name} required />
      </label>
      <label className="field">
        <span>Role</span>
        <input name="role" defaultValue={role} required />
      </label>
      <label className="field">
        <span>Quote</span>
        <textarea name="quote" defaultValue={quote} required style={{ minHeight: "7rem" }} />
      </label>
      <label className="cluster">
        <input type="checkbox" name="published" defaultChecked={published} style={{ width: "auto" }} />
        <span>Published on the public site</span>
      </label>
    </>
  );
}
