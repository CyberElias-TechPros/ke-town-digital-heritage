import type { Metadata } from "next";
import ElderStories from "@/views/ElderStories";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/elder-stories", { title: "Elder Stories Archive - KE Kingdom" });

export default function ElderStoriesRoute() {
  return <ElderStories />;
}
