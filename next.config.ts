import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Build ra .next/standalone (server.js + đúng các node_modules cần chạy) để đóng
  // Docker image nhỏ (issue #126, ADR-0008). `pnpm start` vẫn dùng được như cũ.
  output: "standalone",
}

export default nextConfig
