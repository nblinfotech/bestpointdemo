import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // One canonical host: www and any other alias go to the bare domain.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.bestpointelectronics.ae" }],
        destination: "https://bestpointelectronics.ae/:path*",
        permanent: true,
      },
      { source: "/", destination: "/en", permanent: false },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
