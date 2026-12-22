import type { MetadataRoute } from "next";

// Makes Zutro installable on phones (PWA). The offline service worker is added in week 4.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zutro",
    short_name: "Zutro",
    description: "Scan. Zutro. You're in.",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [],
  };
}
