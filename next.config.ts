import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The templates used to be named after occasions. They now suit any event.
  async redirects() {
    return [
      { source: "/themes/wedding", destination: "/themes/botanical", permanent: true },
      { source: "/themes/annual-dinner", destination: "/themes/modern", permanent: true },
      { source: "/themes/birthday", destination: "/themes/joyful", permanent: true },
      { source: "/themes/special-event", destination: "/themes", permanent: true },
    ];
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
