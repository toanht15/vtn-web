import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Build ra .next/standalone (server.js + đúng các node_modules cần chạy) để đóng
  // Docker image nhỏ (issue #126, ADR-0008). `pnpm start` vẫn dùng được như cũ.
  output: "standalone",
  // Upload ảnh vào Thư viện ảnh (#162) đi qua Server Action: ảnh tối đa 10 MB (lib/admin-kit/media/process.ts)
  // + phần đầu multipart. proxy.ts đọc trước body của mọi request, nên nâng cả giới hạn đó (mặc định 10 MB).
  experimental: {
    serverActions: { bodySizeLimit: "11mb" },
    proxyClientMaxBodySize: "11mb",
  },
}

export default nextConfig
