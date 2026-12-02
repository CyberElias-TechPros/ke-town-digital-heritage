import type { Metadata } from "next";
import NotFound from "@/views/NotFound";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/404", { title: "Page Not Found - KE Kingdom" });

export default function NotFoundRoute() {
  return <NotFound />;
}
