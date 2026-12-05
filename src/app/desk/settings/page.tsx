import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Flash } from "@/components/flash";
import { hasPermission, requireDesk } from "@/lib/actor";
import { one, type Query } from "@/lib/query";
import { minutesEnabled } from "@/lib/settings";
import { updateDigest } from "@/server/account-actions";

export default async function DeskSettingsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireDesk();
  const query = await searchParams;
  const on = await minutesEnabled();
  return (
    <div className="grid gap-6">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div>
        <p className="kicker">Preferences</p>
        <h1 className="mt-2">Your desk, and the shared flag</h1>
      </div>
      <section className="card">
        <h2 className="text-2xl">Minute notices</h2>
        <p className="muted mt-2">
          When this is on, you still receive the in-app notice after MINUTES_BUILD. The toggle is remembered on
          your account for a later mail digest.
        </p>
        <div className="mt-4">
          <ActionForm action={updateDigest} submitLabel="Save preferences">
            <label className="cluster">
              <input
                name="digestEnabled"
                type="checkbox"
                defaultChecked={actor.digestEnabled}
                style={{ width: "auto" }}
              />
              <span>Keep digest notices enabled</span>
            </label>
          </ActionForm>
        </div>
      </section>
      <section className="card">
        <h2 className="text-2xl">minutesEnabled</h2>
        <p className="mt-2">
          The workspace flag is <strong>{on ? "on" : "off"}</strong>. It applies to every session. Transcripts
          save either way. Lines are written only while it is on.
        </p>
        {hasPermission(actor, "settings.write") ? (
          <p className="mt-3">
            <Link className="btn btn-lilac" href="/admin/settings">
              Edit the flag
            </Link>
          </p>
        ) : (
          <p className="muted mt-3">An admin changes this from the ledger settings.</p>
        )}
      </section>
    </div>
  );
}