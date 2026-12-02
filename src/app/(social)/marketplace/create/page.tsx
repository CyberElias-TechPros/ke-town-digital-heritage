import type { Metadata } from "next";
import CreateListing from "@/views/CreateListing";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/marketplace", { title: "Create a Listing - KE Kingdom" });

export default function CreateListingRoute() {
  return <CreateListing />;
}
