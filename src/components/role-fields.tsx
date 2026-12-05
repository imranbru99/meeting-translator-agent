import { PERMISSIONS } from "@/lib/permissions";

export function RoleFields({
  name,
  description,
  selected,
  lockName,
}: {
  name?: string;
  description?: string;
  selected: string[];
  lockName?: boolean;
}) {
  const granted = new Set(selected);
  return (
    <>
      <label className="field">
        <span>Name</span>
        <input name="name" defaultValue={name ?? ""} required disabled={lockName} />
      </label>
      {lockName ? <input type="hidden" name="name" value={name ?? ""} /> : null}
      <label className="field">
        <span>Description</span>
        <input name="description" defaultValue={description ?? ""} maxLength={240} />
      </label>
      <fieldset className="grid gap-2">
        <legend className="font-bold">Permissions</legend>
        <div className="check-grid">
          {PERMISSIONS.map((permission) => (
            <label key={permission.key}>
              <input
                type="checkbox"
                name="permissions"
                value={permission.key}
                defaultChecked={granted.has(permission.key)}
              />
              <span>
                <strong>{permission.key}</strong>
                <br />
                <span className="muted">{permission.description}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
