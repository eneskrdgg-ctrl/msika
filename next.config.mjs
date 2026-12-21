/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  // One address for search engines and visitors: www.getmsika.com → getmsika.com
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.getmsika.com" }], destination: "https://getmsika.com/:path*", permanent: true }];
  },
};
export default nextConfig;
