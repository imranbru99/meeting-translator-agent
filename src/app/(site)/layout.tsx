import { headers } from "next/headers";
import { SiteFrame } from "@/components/site-frame";
import { getActor } from "@/lib/actor";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [actor, path] = await Promise.all([getActor(), headers().then((bag) => bag.get("x-pathname") ?? "")]);
  return (
    <SiteFrame actor={actor} path={path}>
      {children}
    </SiteFrame>
  );
}
