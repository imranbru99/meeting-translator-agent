import Link from "next/link";
import type { Actor } from "@/lib/actor";
import { logout } from "@/server/auth-actions";

const LINKS = [
  ["/admin", "Overview"],
  ["/admin/sessions", "Sessions"],
  ["/admin/lines", "Lines"],
  ["/admin/glossary", "Glossary"],
  ["/admin/jobs", "Jobs"],
  ["/admin/users", "Users"],
  ["/admin/roles", "Roles"],
  ["/admin/audit", "Audit"],
  ["/admin/settings", "Settings"],
  ["/admin/notifications", "Notices"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Pricing"],
  ["/admin/media", "Media"],
  ["/admin/export", "Export"],
] as const;

function current(path: string, href: string) {
  if (href === "/admin") return path === "/admin" ? "page" : undefined;
  return path === href || path.startsWith(`${href}/`) ? "page" : undefined;
}

export function AdminFrame({
  actor,
  path,
  minutesOn,
  children,
}: {
  actor: Actor;
  path: string;
  minutesOn: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <header className="admin-mast no-print">
        <div className="wrap py-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="kicker" style={{ color: "#ddd6fe" }}>
                Ledger
              </p>
              <Link className="wordmark" href="/admin" style={{ color: "white" }}>
                Linelight <em>admin</em>
              </Link>
              <p className="text-sm" style={{ color: "#e9e4ff" }}>
                {actor.name} · {actor.roleName}
                {minutesOn ? " · minutes on" : " · minutes paused"}
              </p>
            </div>
            <div className="cluster">
              <Link className="btn btn-lilac" href="/desk">
                Desk
              </Link>
              <form action={logout}>
                <button className="btn btn-ghost" type="submit">
                  Sign out
                </button>
              </form>
            </div>
          </div>
          <nav className="admin-nav mt-4" aria-label="Admin">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} aria-current={current(path, href)}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" className="wrap py-8">
        {children}
      </main>
    </div>
  );
}
