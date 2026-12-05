import Link from "next/link";
import type { Actor } from "@/lib/actor";
import { hasPermission } from "@/lib/actor";
import { MAINTAINER, siteName } from "@/lib/site";
import { logout } from "@/server/auth-actions";

const LINKS = [
  ["/features", "Product"],
  ["/method", "Method"],
  ["/sample", "Sample"],
  ["/glossary", "Glossary"],
  ["/pricing", "Pricing"],
  ["/blog", "Journal"],
  ["/about", "About"],
  ["/contact", "Contact"],
] as const;

function current(path: string, href: string) {
  if (href === "/") return path === "/" ? "page" : undefined;
  return path === href || path.startsWith(`${href}/`) ? "page" : undefined;
}

export function SiteFrame({
  path,
  actor,
  children,
}: {
  path: string;
  actor: Actor | null;
  children: React.ReactNode;
}) {
  return (
    <div>
      <header className="site-header no-print">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Link className="wordmark" href="/">
              Linelight <em>Minutes</em>
            </Link>
            <div className="cluster">
              {actor ? (
                <>
                  <Link className="btn btn-ghost" href="/desk">
                    Desk
                  </Link>
                  {hasPermission(actor, "admin.access") ? (
                    <Link className="btn btn-lilac" href="/admin">
                      Ledger
                    </Link>
                  ) : null}
                  <form action={logout}>
                    <button className="btn btn-ghost" type="submit">
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link className="btn btn-ghost" href="/login">
                    Sign in
                  </Link>
                  <Link className="btn btn-primary" href="/register">
                    Open a desk
                  </Link>
                </>
              )}
            </div>
          </div>
          <hr className="lightline" />
          <nav className="site-nav mt-3" aria-label="Public">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} aria-current={current(path, href)}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer no-print">
        <div className="wrap">
          <p>
            {siteName} keeps a labeled transcript as speaker sections. The second line swaps glossary terms and
            leaves the rest of the sentence alone.
          </p>
          <p className="mt-2">
            Maintained by {MAINTAINER.name}.{" "}
            <a href={`mailto:${MAINTAINER.email}`}>{MAINTAINER.email}</a>
            {" · "}
            <a href={MAINTAINER.github}>{MAINTAINER.github}</a>
          </p>
          <nav className="footer-links" aria-label="Footer">
            <Link href="/faq">FAQ</Link>
            <Link href="/security">Security</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/sample">Sample folio</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
