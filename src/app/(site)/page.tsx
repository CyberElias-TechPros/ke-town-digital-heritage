import type { Metadata } from "next";
import Index from "@/views/Index";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/", { title: "KE Kingdom Digital Heritage - Preserving Kalabari Culture" });

export default function IndexRoute() {
  return <Index />;
}
