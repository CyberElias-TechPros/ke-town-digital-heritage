import type { Metadata } from "next";
import Search from "@/views/Search";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/search", { title: "Search - KE Kingdom" });

export default function SearchRoute() {
  return <Search />;
}
