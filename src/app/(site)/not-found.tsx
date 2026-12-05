import Link from "next/link";

export default function SiteNotFound() {
  return (
    <div className="wrap py-16">
      <p className="kicker">Missing page</p>
      <h1 className="mt-3">That public page is not published.</h1>
      <Link className="btn btn-primary mt-6" href="/">
        Return home
      </Link>
    </div>
  );
}
