import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: "https://supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "APNI_POORI_SUPABASE_PUBLISHABLE_KEY_YAHAN_PASTE_KAREIN",
  },
  experimental: {
    serverActions: { bodySizeLimit: "1mb" }
  }
};

export default nextConfig;
