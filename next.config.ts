import type { NextConfig } from "next";
import { MEMBER_PATHS } from "./src/lib/site";

const nextConfig: NextConfig = {
  // Room for a shared file of up to 2 MB.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  headers: async () => MEMBER_PATHS.map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex" }] })),
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
