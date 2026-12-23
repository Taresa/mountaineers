import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME, short_name: "Mountaineers", description: "Trips, sign-ups and membership for the Spokane Mountaineers. A test version.",
    start_url: "/", display: "standalone", background_color: "#f7f9f6", theme_color: "#0e5a24",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
