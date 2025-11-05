import path from 'path';
import { fileURLToPath } from 'url';

// Define __dirname for ESM
const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    // ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  // webpack: (config) => {
  //   // Alias @prisma/client to a local stub to remove prisma from build
  //   config.resolve = config.resolve || {};
  //   config.resolve.alias = config.resolve.alias || {};
  //   config.resolve.alias['@prisma/client'] = path.resolve(__dirname, 'src/stubs/prismaClient.ts');
  //   return config;
  // },
};

export default nextConfig;
