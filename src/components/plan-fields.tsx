export function PlanFields({
  name = "",
  priceLabel = "",
  description = "",
  features = "",
  sortOrder = 0,
  highlighted = false,
}: {
  name?: string;
  priceLabel?: string;
  description?: string;
  features?: string;
  sortOrder?: number;
  highlighted?: boolean;
}) {
  return (
    <>
      <label className="field">
        <span>Name</span>
        <input name="name" defaultValue={name} required />
      </label>
      <label className="field">
        <span>Price label</span>
        <input name="priceLabel" defaultValue={priceLabel} required />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea name="description" defaultValue={description} required style={{ minHeight: "5rem" }} />
      </label>
      <label className="field">
        <span>Features, one per line</span>
        <textarea name="features" defaultValue={features} style={{ minHeight: "8rem" }} />
      </label>
      <label className="field">
        <span>Sort order</span>
        <input name="sortOrder" type="number" min={0} max={99} defaultValue={sortOrder} />
      </label>
      <label className="cluster">
        <input type="checkbox" name="highlighted" defaultChecked={highlighted} style={{ width: "auto" }} />
        <span>Highlight this plan</span>
      </label>
    </>
  );
}
