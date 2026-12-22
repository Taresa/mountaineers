import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Room for a shared file of up to 2 MB.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
