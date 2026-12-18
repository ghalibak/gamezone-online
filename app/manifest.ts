import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "GAMEZONE CRM", short_name: "GAMEZONE", start_url: "/", display: "standalone", background_color: "#1d1b3a", theme_color: "#1d1b3a",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }] };
}
