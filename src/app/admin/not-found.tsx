import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div>
      <h1>That ledger page is not here.</h1>
      <Link className="btn btn-primary mt-6" href="/admin">
        Overview
      </Link>
    </div>
  );
}
