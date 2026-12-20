import type { NextConfig } from "next";

const isAdminSite = process.env.NEXT_PUBLIC_APP_MODE === "admin";

const nextConfig: NextConfig = {
  async redirects() {
    if (isAdminSite) {
      return [
        {
          source: "/",
          destination: "/admin",
          permanent: false,
        },
      ];
    }
    return [];
  },
};

export default nextConfig;
