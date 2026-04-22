import type { NextConfig } from "next";

const allowed = process.env.ALLOWED_DEV_ORIGINS
  ? process.env.ALLOWED_DEV_ORIGINS.split(",")
  : ["http://172.30.80.1:3000"];

const nextConfig: NextConfig = {
  allowedDevOrigins: allowed,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hebbkx1anhila5yf.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default nextConfig;
