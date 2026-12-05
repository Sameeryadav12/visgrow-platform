import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve modern formats and only the sizes actually used.
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 828, 1080, 1280, 1920],
    // Photos and logos uploaded in the admin live in Vercel Blob. Without this
    // Next refuses to show any image from there.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },

  poweredByHeader: false,

  // Development only. The tests hit 127.0.0.1 rather than localhost (Windows
  // resolves localhost to IPv6 first, which the dev server doesn't listen on),
  // and Next treats that as a different origin. Has no effect in production.
  allowedDevOrigins: ["127.0.0.1", "localhost"],

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Stop the site being framed by anyone else — the usual vector for
          // clickjacking a form like the enquiry one.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
      {
        // Enquiry data and the admin must never be cached by a proxy or CDN.
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // The signed-in areas. The pages already set a noindex meta tag, but
        // a header also covers non-HTML responses and file downloads, and
        // no-store stops a customer's own page being served to the next
        // person from a shared cache or a browser's back button.
        source: "/:path(portal|my-program)/:rest*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
        ],
      },
    ];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
