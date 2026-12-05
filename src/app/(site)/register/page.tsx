import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { register } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="wrap py-12">
      <div className="login-split">
        <aside className="login-panel">
          <p className="kicker" style={{ color: "#ddd6fe" }}>
            Register
          </p>
          <h1 className="mt-3 text-4xl" style={{ color: "white" }}>
            A member desk of your own.
          </h1>
          <p className="mt-4">
            New accounts receive the member role. You can paste sessions and read the shared glossary. Role edits
            and user deletion stay with an admin.
          </p>
        </aside>
        <div className="login-form">
          <ActionForm action={register} submitLabel="Create account">
            <label className="field">
              <span>Name</span>
              <input name="name" required minLength={2} maxLength={80} autoComplete="name" />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label className="field">
              <span>Password</span>
              <input name="password" type="password" required minLength={8} autoComplete="new-password" />
            </label>
          </ActionForm>
          <p className="muted mt-4 text-sm">
            Already on the desk? <Link href="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
