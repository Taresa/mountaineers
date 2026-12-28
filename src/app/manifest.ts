import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME, short_name: "Mountaineers", description: "Trips, sign-ups and membership for an outdoor club. A demo.",
    start_url: "/", display: "standalone", background_color: "#f6f8fa", theme_color: "#155e75",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
