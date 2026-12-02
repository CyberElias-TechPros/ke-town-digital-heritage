import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The API layer talks to libsql (local file or Turso) which ships native
  // bindings — keep it out of the bundling pipeline.
  serverExternalPackages: ["@libsql/client"],

  // The legacy flat ESLint config predates Next's build lint and flags
  // rules the new file-based routes trip (export-anywhere in "use client"
  // files). Lint stays available via `npm run lint`.
  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
