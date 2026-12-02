import type { Metadata } from "next";
import CreateGroup from "@/views/CreateGroup";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/groups", { title: "Create a Group - KE Kingdom" });

export default function CreateGroupRoute() {
  return <CreateGroup />;
}
