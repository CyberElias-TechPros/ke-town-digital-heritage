import type { Metadata } from "next";
import GroupDetail from "@/views/GroupDetail";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/groups", { title: "Group - KE Kingdom" });

export default function GroupDetailRoute() {
  return <GroupDetail />;
}
