import type { Metadata } from "next";
import Notifications from "@/views/Notifications";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/notifications", { title: "Notifications - KE Kingdom" });

export default function NotificationsRoute() {
  return <Notifications />;
}
