import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The MySQL driver runs as a normal Node.js package rather than being bundled.
  serverExternalPackages: ["mysql2"],
  async redirects() {
    return [
      // One canonical host: www and any other alias go to the bare domain.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.bestpointelectronics.ae" }],
        destination: "https://bestpointelectronics.ae/:path*",
        permanent: true,
      },
      // The PC builder moved from "Build your PC" to "Assemble your PC".
      { source: "/:locale(en|ar)/build-your-pc", destination: "/:locale/assemble-your-pc", permanent: true },
      { source: "/", destination: "/en", permanent: false },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
