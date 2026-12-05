import type { Metadata } from "next";
import { MAINTAINER } from "@/lib/site";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="wrap py-12">
      <p className="kicker">Terms</p>
      <h1 className="mt-3">How to use the desk</h1>
      <div className="prose">
        <p>
          Linelight Minutes files transcripts you are allowed to store. Do not paste a conversation you do not have
          a right to keep. The seeded accounts and the Northwharf review are for demonstration.
        </p>
        <p>
          Minutes are a reading of the paste under the published rules: speaker blocks, first-sentence headers, and
          glossary swaps. They are not legal advice, a vote record, or a list of assignments. If minutesEnabled is
          off, the transcript remains and the lines are not rewritten.
        </p>
        <p>
          Staff may edit sessions, glossary terms, journal posts, and settings they are granted. They may not edit
          roles or delete user accounts. Admins may. You are responsible for the password on your account.
        </p>
        <p>
          The software is provided as a working desk maintained by {MAINTAINER.name}. Questions about these terms
          go to {MAINTAINER.email}.
        </p>
      </div>
    </div>
  );
}
