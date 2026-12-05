import { headers } from "next/headers";
import { AdminFrame } from "@/components/admin-frame";
import { requireAdmin } from "@/lib/actor";
import { minutesEnabled } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireAdmin();
  const path = (await headers()).get("x-pathname") ?? "";
  const minutesOn = await minutesEnabled();
  return (
    <AdminFrame actor={actor} path={path} minutesOn={minutesOn}>
      {children}
    </AdminFrame>
  );
}
