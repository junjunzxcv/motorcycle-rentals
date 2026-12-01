import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // License photos and contract files are sent through server actions. Vercel caps requests at 4.5 MB.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
};

export default nextConfig;
