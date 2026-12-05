import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { Flash } from "@/components/flash";
import { one, type Query } from "@/lib/query";
import { MAINTAINER } from "@/lib/site";
import { sendContact } from "@/server/site-actions";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  return (
    <div className="wrap grid gap-8 py-12">
      <div className="split-2">
        <div>
          <p className="kicker">Contact</p>
          <h1 className="mt-3">Write to the desk</h1>
          <p className="muted mt-3">
            {MAINTAINER.name} reads messages sent here. Email{" "}
            <a href={`mailto:${MAINTAINER.email}`}>{MAINTAINER.email}</a> or use the form. The GitHub project is{" "}
            <a href={MAINTAINER.github}>{MAINTAINER.github}</a>.
          </p>
        </div>
        <div className="card">
          <Flash error={one(query, "error")} notice={one(query, "notice")} />
          <ActionForm action={sendContact} submitLabel="Send message">
            <div className="hp" aria-hidden="true">
              <label>
                Company
                <input name="company" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <label className="field">
              <span>Name</span>
              <input name="name" required maxLength={80} />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" required maxLength={160} />
            </label>
            <label className="field">
              <span>Subject</span>
              <input name="subject" required maxLength={140} />
            </label>
            <label className="field">
              <span>Message</span>
              <textarea name="message" required minLength={10} style={{ minHeight: "9rem" }} />
            </label>
          </ActionForm>
        </div>
      </div>
    </div>
  );
}
