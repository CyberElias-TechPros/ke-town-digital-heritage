import type { Metadata } from "next";
import Environment from "@/views/Environment";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/environment", { title: "Environment - KE Kingdom" });

export default function EnvironmentRoute() {
  return <Environment />;
}
