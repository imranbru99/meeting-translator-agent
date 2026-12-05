import { ActionForm } from "@/components/action-form";
import { Flash } from "@/components/flash";
import { requireDesk } from "@/lib/actor";
import { one, type Query } from "@/lib/query";
import { TIMEZONES } from "@/lib/site";
import { updatePassword, updateProfile } from "@/server/account-actions";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireDesk();
  const query = await searchParams;
  return (
    <div className="grid gap-8">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div>
        <p className="kicker">Profile</p>
        <h1 className="mt-2">{actor.name}</h1>
        <p className="muted mt-2">
          {actor.email} · {actor.roleName}
        </p>
      </div>
      <div className="split-2">
        <section className="card">
          <h2 className="text-2xl">Name on the folio</h2>
          <div className="mt-4">
            <ActionForm action={updateProfile} submitLabel="Save profile">
              <label className="field">
                <span>Name</span>
                <input name="name" defaultValue={actor.name} required minLength={2} />
              </label>
              <label className="field">
                <span>Bio</span>
                <textarea name="bio" defaultValue={actor.bio} style={{ minHeight: "7rem" }} />
              </label>
              <label className="field">
                <span>Timezone</span>
                <select name="timezone" defaultValue={actor.timezone}>
                  {TIMEZONES.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
              </label>
            </ActionForm>
          </div>
        </section>
        <section className="card">
          <h2 className="text-2xl">Password</h2>
          <div className="mt-4">
            <ActionForm action={updatePassword} submitLabel="Update password">
              <label className="field">
                <span>Current password</span>
                <input name="current" type="password" autoComplete="current-password" required />
              </label>
              <label className="field">
                <span>New password</span>
                <input name="next" type="password" autoComplete="new-password" required minLength={8} />
              </label>
              <label className="field">
                <span>Confirm</span>
                <input name="confirm" type="password" autoComplete="new-password" required minLength={8} />
              </label>
            </ActionForm>
          </div>
        </section>
      </div>
    </div>
  );
}
