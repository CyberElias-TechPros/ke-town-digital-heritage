import type { Metadata } from "next";
import Register from "@/views/Register";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/register", { title: "Register - KE Kingdom" });

export default function RegisterRoute() {
  return <Register />;
}
