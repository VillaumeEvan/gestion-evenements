import type { NextConfig } from "next";

const allowed = process.env.ALLOWED_DEV_ORIGINS
  ? process.env.ALLOWED_DEV_ORIGINS.split(",")
  : ["http://172.30.80.1:3000"];

const nextConfig: NextConfig = {
  allowedDevOrigins: allowed,
};

export default nextConfig;
