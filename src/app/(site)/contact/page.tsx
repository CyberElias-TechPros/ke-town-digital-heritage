import type { Metadata } from "next";
import Contact from "@/views/Contact";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/contact", { title: "Contact Us - KE Kingdom" });

export default function ContactRoute() {
  return <Contact />;
}
