import type { Metadata } from "next";
import Settings from "@/views/Settings";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/settings", { title: "Settings - KE Kingdom" });

export default function SettingsRoute() {
  return <Settings />;
}
