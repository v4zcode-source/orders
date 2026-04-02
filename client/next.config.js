/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'https://orders-production-5074.up.railway.app',
  },
  images: { domains: ['localhost', 'orders-production-5074.up.railway.app'] },
};
module.exports = nextConfig;
