import type { Metadata } from "next";
import SavedPosts from "@/views/SavedPosts";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/saved", { title: "Saved Posts - KE Kingdom" });

export default function SavedPostsRoute() {
  return <SavedPosts />;
}
