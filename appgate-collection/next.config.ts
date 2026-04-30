import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "cuddly-system-pj6v9rvq6v692r7gp-3000.app.github.dev",
      ],
    },
  },
  allowedDevOrigins: [
    "cuddly-system-pj6v9rvq6v692r7gp-3000.app.github.dev",
  ],
};

export default nextConfig;
