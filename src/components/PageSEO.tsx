/**
 * Page metadata is now rendered on the server (src/lib/seo.ts + the
 * `metadata` export of each Next.js route). This component stays as a no-op
 * so page code keeps working unchanged.
 */
export default function SEO({ page: _page }: { page?: string }) {
  return null;
}
