export function BlogFields({
  title = "",
  excerpt = "",
  content = "",
  slug = "",
  published = false,
}: {
  title?: string;
  excerpt?: string;
  content?: string;
  slug?: string;
  published?: boolean;
}) {
  return (
    <>
      <label className="field">
        <span>Title</span>
        <input name="title" defaultValue={title} required />
      </label>
      <label className="field">
        <span>Slug</span>
        <input name="slug" defaultValue={slug} placeholder="Leave blank to build it from the title" />
      </label>
      <label className="field">
        <span>Excerpt</span>
        <textarea name="excerpt" defaultValue={excerpt} required style={{ minHeight: "5rem" }} />
      </label>
      <label className="field">
        <span>Body</span>
        <textarea name="content" defaultValue={content} required style={{ minHeight: "16rem" }} />
      </label>
      <label className="cluster">
        <input type="checkbox" name="published" defaultChecked={published} style={{ width: "auto" }} />
        <span>Published</span>
      </label>
    </>
  );
}
