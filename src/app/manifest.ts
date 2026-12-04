import type { MetadataRoute } from "next";

/** Lets phones install the site to the home screen and open it like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Best Point Electronics",
    short_name: "Best Point",
    description: "Laptops, gaming PCs, custom PC builds and IT services in Deira, Dubai.",
    start_url: "/en",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#070b1f",
    theme_color: "#070b1f",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
