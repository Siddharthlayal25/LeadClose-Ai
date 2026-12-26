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
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_oIYYHUfoLO40m2bqc541gQ_aa_Qd5Vj",
  },
  experimental: {
    serverActions: { bodySizeLimit: "1mb" }
  }
};

export default nextConfig;
