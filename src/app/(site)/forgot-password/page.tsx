import type { Metadata } from "next";
import ForgotPassword from "@/views/ForgotPassword";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/forgot-password", { title: "Reset Password - KE Kingdom" });

export default function ForgotPasswordRoute() {
  return <ForgotPassword />;
}
