/** @type {import('next').NextConfig} */
const nextConfig = {
  // `next dev` and `next build` both write to .next, so building while the
  // dev server is up replaces the chunks it is serving and the running app
  // dies with "Cannot find module './787.js'". Deploys leave this unset and
  // still get .next; `npm run check` points it somewhere else so a local
  // verification build cannot take down a page someone is looking at.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }],
  },
};

export default nextConfig;
