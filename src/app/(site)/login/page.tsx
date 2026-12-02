import type { Metadata } from "next";
import Login from "@/views/Login";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/login", { title: "Login - KE Kingdom" });

export default function LoginRoute() {
  return <Login />;
}
