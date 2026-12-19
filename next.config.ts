import type { NextConfig } from "next";

const cors = [
  { key: "Access-Control-Allow-Origin", value: "*" },
  { key: "Access-Control-Allow-Methods", value: "GET, POST, PATCH, PUT, DELETE, OPTIONS" },
  { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization, X-Signature, X-Request-Id" },
];

const nextConfig: NextConfig = {
  async headers() { return [{ source: "/api/:path*", headers: cors }]; },
};
export default nextConfig;
