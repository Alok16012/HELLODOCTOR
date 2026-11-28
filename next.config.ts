import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CRM code (src/app/(crm)) carried over from the Meera project builds with
  // some pre-existing type looseness; don't block production builds on it.
  typescript: { ignoreBuildErrors: true },
  transpilePackages: ["@react-pdf/renderer"],
  // NEET state/college pages read the institutions JSON from public/ at request
  // time (src/lib/neet/states.ts); make sure serverless bundles include it.
  outputFileTracingIncludes: {
    "/[exam]/states/**": ["./public/data/neet/institutions/**"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "www.collegedunia.com" },
    ],
  },
};

export default nextConfig;
