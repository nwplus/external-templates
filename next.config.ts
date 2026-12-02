import type { NextConfig } from "next";

/**
 * The nwPlus platform API the site reads its FAQs and application deadline
 * from: production for `build:prod`, staging for everything else. Set
 * NEXT_PUBLIC_API_URL to point at another one (a local API, say).
 */
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.DEPLOY_ENV === "PRODUCTION"
    ? "https://api.nwplus.io"
    : "https://api.seminus.io");

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_API_URL: API_URL },
  images: {
    // Must disable for output: "export"
    unoptimized: true,
  },
  output: "export",
};

export default nextConfig;
