import type { Metadata } from "next";
import Groups from "@/views/Groups";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/groups", { title: "Groups - KE Kingdom" });

export default function GroupsRoute() {
  return <Groups />;
}
