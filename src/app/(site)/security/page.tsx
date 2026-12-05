import type { Metadata } from "next";
import { MAINTAINER } from "@/lib/site";

export const metadata: Metadata = { title: "Security" };

export default function SecurityPage() {
  return (
    <div className="wrap py-12">
      <p className="kicker">Security</p>
      <h1 className="mt-3">The transcript stays on this desk</h1>
      <div className="prose">
        <p>
          Passwords are stored as bcrypt hashes. Sign-in sets an httpOnly cookie signed with jose (HS256). The
          cookie names the account; every later check loads that person’s role and permissions from the database.
        </p>
        <p>
          A member sees the sessions they own. Staff and admins, who hold admin access, can read the shared desk.
          Server actions repeat those checks. Hiding a button is not the control.
        </p>
        <p>
          The STAFF role cannot be saved with role editing or user deletion. The ADMIN role cannot be saved without
          them. System role names stay fixed, and the last admin account cannot be removed.
        </p>
        <p>
          MINUTES_BUILD reads the transcript already stored here and applies the glossary in process. It does not
          send the paste to a translation vendor. If you suspect a problem with an account, write to{" "}
          {MAINTAINER.email}.
        </p>
      </div>
    </div>
  );
}
