import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'hellosafe.com' },
      { protocol: 'https', hostname: 'www.hellosafe.com' },
    ],
  },
};

export default nextConfig;
