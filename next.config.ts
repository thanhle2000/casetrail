import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Nút dev của Next.js mặc định ở góc trái dưới, đè lên avatar tài khoản ở đáy rail.
  devIndicators: { position: "bottom-right" },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};

export default nextConfig;
