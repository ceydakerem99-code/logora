/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@logora/shared'],
  images: {
    domains: ['*.supabase.co'],
  },
};

module.exports = nextConfig;
