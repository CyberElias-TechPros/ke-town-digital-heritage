import type { Metadata } from "next";
import Diaspora from "@/views/Diaspora";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/diaspora", { title: "Diaspora Connect - KE Kingdom" });

export default function DiasporaRoute() {
  return <Diaspora />;
}
