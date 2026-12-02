import type { Metadata } from "next";
import Profile from "@/views/Profile";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/profile", { title: "Profile - KE Kingdom" });

export default function ProfileRoute() {
  return <Profile />;
}
