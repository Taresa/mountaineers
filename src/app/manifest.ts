import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME, short_name: APP_NAME, description: "Trips, sign-ups and membership for an outdoor club. A portfolio demo.",
    start_url: "/", display: "standalone", background_color: "#f2f6f4", theme_color: "#0f3a32",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
