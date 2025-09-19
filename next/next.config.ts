import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Prevent bundling native odbc module with Next.js
      config.externals = [...(config.externals || []), "odbc"];
    }
    return config;
  },
};

export default nextConfig;
