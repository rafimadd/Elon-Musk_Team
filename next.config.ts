import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the dev server to be opened from the local network (phone/other devices).
  allowedDevOrigins: ["192.168.0.93", "192.168.20.16", "10.10.4.175"],
  // Keep the UI clean when the app is opened from a browser in development.
  devIndicators: false,
};

export default nextConfig;
