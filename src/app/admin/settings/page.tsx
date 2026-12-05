import { ActionForm } from "@/components/action-form";
import { DeleteForm } from "@/components/delete-form";
import { Flash } from "@/components/flash";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { PROTECTED_SETTINGS } from "@/lib/settings";
import { deleteSetting, saveSetting } from "@/server/admin-actions";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireAdmin();
  const query = await searchParams;
  const settings = await prisma.setting.findMany({ orderBy: { key: "asc" } });
  const canWrite = hasPermission(actor, "settings.write");
  const protectedKeys = new Set<string>(PROTECTED_SETTINGS);
  return (
    <div className="grid gap-6">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div>
        <p className="kicker">Settings</p>
        <h1 className="mt-2">Workspace flags</h1>
        <p className="muted mt-2 max-w-2xl">
          minutesEnabled must be true or false. While it is false, MINUTES_BUILD records a failure and does not
          replace minute lines.
        </p>
      </div>
      <div className="grid gap-3">
        {settings.map((setting) => (
          <article key={setting.id} className="card grid gap-3">
            {canWrite ? (
              <ActionForm action={saveSetting} submitLabel="Save">
                <input type="hidden" name="key" value={setting.key} />
                <label className="field">
                  <span>{setting.key}</span>
                  {setting.key === "minutesEnabled" ? (
                    <select name="value" defaultValue={setting.value === "false" ? "false" : "true"}>
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </select>
                  ) : (
                    <input name="value" defaultValue={setting.value} />
                  )}
                </label>
              </ActionForm>
            ) : (
              <p>
                <strong>{setting.key}</strong>: {setting.value}
              </p>
            )}
            {canWrite && !protectedKeys.has(setting.key) ? (
              <DeleteForm
                action={deleteSetting}
                id={setting.key}
                label="Remove setting"
                message="Remove this setting?"
                hidden={{ key: setting.key }}
              />
            ) : null}
          </article>
        ))}
      </div>
      {canWrite ? (
        <section className="card">
          <h2 className="text-2xl">Add a setting</h2>
          <div className="mt-3">
            <ActionForm action={saveSetting} submitLabel="Add setting">
              <label className="field">
                <span>Key</span>
                <input name="key" required placeholder="deskLabel" />
              </label>
              <label className="field">
                <span>Value</span>
                <input name="value" required />
              </label>
            </ActionForm>
          </div>
        </section>
      ) : null}
    </div>
  );
}