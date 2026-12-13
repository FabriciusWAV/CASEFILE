import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=true builds a fully static site into `out/` (served from /<repo>/ on GitHub Pages).
 * Without it, the app runs normally with `next dev` / `next start`.
 */
const pages = process.env.GITHUB_PAGES === "true";
const basePath = process.env.NEXT_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_BASE_PATH: pages ? basePath : "" },
  ...(pages ? { output: "export", trailingSlash: true, basePath, images: { unoptimized: true } } : {}),
};

export default nextConfig;
