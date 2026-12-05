export function MediaFields({
  filename = "",
  mimeType = "image/svg+xml",
  url = "",
  alt = "",
}: {
  filename?: string;
  mimeType?: string;
  url?: string;
  alt?: string;
}) {
  return (
    <>
      <label className="field">
        <span>Filename</span>
        <input name="filename" defaultValue={filename} required />
      </label>
      <label className="field">
        <span>Mime type</span>
        <input name="mimeType" defaultValue={mimeType} required />
      </label>
      <label className="field">
        <span>URL</span>
        <input name="url" defaultValue={url} required placeholder="/mark.svg" />
      </label>
      <label className="field">
        <span>Alt text</span>
        <input name="alt" defaultValue={alt} />
      </label>
    </>
  );
}
