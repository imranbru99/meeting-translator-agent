import Link from "next/link";
import type { Actor } from "@/lib/actor";
import { hasPermission } from "@/lib/actor";
import { logout } from "@/server/auth-actions";

const LINKS = [
  ["/desk", "Desk"],
  ["/desk/sessions", "Sessions"],
  ["/desk/glossary", "Glossary"],
  ["/desk/notifications", "Notices"],
  ["/desk/profile", "Profile"],
  ["/desk/settings", "Preferences"],
] as const;

function current(path: string, href: string) {
  if (href === "/desk") return path === "/desk" ? "page" : undefined;
  return path === href || path.startsWith(`${href}/`) ? "page" : undefined;
}

export function DeskFrame({
  actor,
  path,
  unread,
  minutesOn,
  children,
}: {
  actor: Actor;
  path: string;
  unread: number;
  minutesOn: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <header className="desk-top no-print">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <Link className="wordmark" href="/desk">
                Linelight <em>desk</em>
              </Link>
              <p className="muted text-sm">
                {actor.name} · {actor.roleName}
                {minutesOn ? "" : " · minutes paused"}
              </p>
            </div>
            <div className="cluster">
              {hasPermission(actor, "admin.access") ? (
                <Link className="btn btn-lilac" href="/admin">
                  Ledger
                </Link>
              ) : null}
              <Link className="btn btn-ghost" href="/">
                Site
              </Link>
              <form action={logout}>
                <button className="btn btn-ghost" type="submit">
                  Sign out
                </button>
              </form>
            </div>
          </div>
          <nav className="desk-nav mt-3" aria-label="Desk">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} aria-current={current(path, href)}>
                {label}
                {href === "/desk/notifications" && unread > 0 ? ` (${unread})` : ""}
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
