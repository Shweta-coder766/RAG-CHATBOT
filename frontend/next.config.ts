import type { NextConfig } from "next";

const nextConfig: NextConfig = {

  turbopack: {
    root: process.cwd(),
  },

  experimental: {
    proxyClientMaxBodySize: "30mb",
  },

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://127.0.0.1:3000/:path*",
      },
    ];
  },
};

export default nextConfig;