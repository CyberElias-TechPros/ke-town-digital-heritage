import type { Metadata } from "next";
import Gallery from "@/views/Gallery";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/gallery", { title: "Gallery - KE Kingdom" });

export default function GalleryRoute() {
  return <Gallery />;
}
