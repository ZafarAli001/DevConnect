import path from 'path'

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    // Required when multiple lockfiles exist at different directory levels.
    // Points specifically to THIS project directory so Turbopack does NOT
    // watch parent directories (C:\Users\aliza) or node_modules.
    root: path.resolve('./'),
  },
}

export default nextConfig
