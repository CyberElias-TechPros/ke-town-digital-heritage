import type { Metadata } from "next";
import Culture from "@/views/Culture";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/culture", { title: "Culture & Traditions - KE Kingdom" });

export default function CultureRoute() {
  return <Culture />;
}
