import type { Metadata } from "next";
import { MAINTAINER } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap py-12">
      <p className="kicker">Privacy</p>
      <h1 className="mt-3">What the desk keeps</h1>
      <div className="prose">
        <p>
          An account stores your name, email, password hash, a short bio, timezone, and whether you want minute
          notices. A session stores its title, the time it was held, the raw transcript, and the minute lines
          derived from it. The glossary is shared across the workspace.
        </p>
        <p>
          The owner of a session can read it. People with admin access can read every session, because they tend
          the shared desk. Contact messages store the name, email, subject, and message you submit on the contact
          page, plus a status the desk uses to mark them read or archived.
        </p>
        <p>
          The sign-in cookie is the only cookie Linelight sets. It is httpOnly, lasts seven days, and is marked
          secure in production. The public journal shows only posts an editor has published.
        </p>
        <p>
          This copy describes the application as it runs with its SQLite file. To ask for a correction or a
          deletion of a contact message, email {MAINTAINER.name} at {MAINTAINER.email}.
        </p>
      </div>
    </div>
  );
}
