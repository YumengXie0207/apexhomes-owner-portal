/** @type {import('next').NextConfig} */
const nextConfig = {
  // `next dev` and `next build` both write to .next, so building while the
  // dev server is up replaces the chunks it is serving and the running app
  // dies with "Cannot find module './787.js'". Deploys leave this unset and
  // still get .next; `npm run check` points it somewhere else so a local
  // verification build cannot take down a page someone is looking at.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    // Attachments travel through a server action, and the 1 MB default cuts
    // off a single phone photo. The browser shrinks images before sending, so
    // this headroom is for the occasional large PDF rather than for raw
    // camera files.
    serverActions: { bodySizeLimit: "12mb" },
  },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }],
  },
};

export default nextConfig;
