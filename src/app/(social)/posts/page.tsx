import type { Metadata } from "next";
import Posts from "@/views/Posts";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/posts", { title: "Community Posts - KE Kingdom" });

export default function PostsRoute() {
  return <Posts />;
}
