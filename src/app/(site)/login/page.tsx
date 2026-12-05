import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { safeInternalPath } from "@/lib/http";
import { one, type Query } from "@/lib/query";
import { login } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const next = safeInternalPath(one(query, "next"), "");
  return (
    <div className="wrap py-12">
      <div className="login-split">
        <aside className="login-panel">
          <p className="kicker" style={{ color: "#ddd6fe" }}>
            Sign in
          </p>
          <h1 className="mt-3 text-4xl" style={{ color: "white" }}>
            The folio is waiting.
          </h1>
          <p className="mt-4">
            Admins and staff land on the ledger. A member lands on the desk, where their own sessions live.
          </p>
          <ul className="mt-6 grid gap-2 text-sm">
            <li>admin@linelight.test · Admin12345!</li>
            <li>staff@linelight.test · Staff12345!</li>
            <li>user@linelight.test · User12345!</li>
          </ul>
        </aside>
        <div className="login-form">
          <ActionForm action={login} submitLabel="Sign in">
            <input type="hidden" name="next" value={next} />
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" autoComplete="username" required />
            </label>
            <label className="field">
              <span>Password</span>
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
          </ActionForm>
          <p className="muted mt-4 text-sm">
            Need a seat? <Link href="/register">Register a member account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
