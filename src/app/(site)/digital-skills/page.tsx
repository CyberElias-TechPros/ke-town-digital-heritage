import type { Metadata } from "next";
import DigitalSkills from "@/views/DigitalSkills";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/digital-skills", { title: "Digital Skills - KE Kingdom" });

export default function DigitalSkillsRoute() {
  return <DigitalSkills />;
}
