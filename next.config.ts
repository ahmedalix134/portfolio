import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/Ahmed_Ali_Resumee.pdf",
        destination: "/Ahmed_Ali_Resume.pdf",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
