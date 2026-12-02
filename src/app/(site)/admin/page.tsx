import type { Metadata } from "next";
import Admin from "@/views/Admin";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/admin", { title: "Admin Console - KE Kingdom" });

export default function AdminRoute() {
  return <Admin />;
}
