import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.watchOptions = {
      ...config.watchOptions,
      ignored: ["**/node_modules/**", "/data/data", "/data", "/"],
    };
    return config;
  },
};

export default nextConfig;
