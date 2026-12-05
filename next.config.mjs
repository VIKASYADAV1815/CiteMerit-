/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    /* Dashboard pages are force-dynamic (fresh data on every visit), which by default also
       means the client throws away the payload the instant you navigate away — so clicking back
       to a page you just had open re-fetches from Supabase again. This keeps a page's last
       payload for 30s client-side, so switching between sidebar pages within that window is
       instant. Any action that changes data already calls router.refresh(), which still forces
       a real refetch regardless of this cache. */
    staleTimes: { dynamic: 30 },
  },
  async headers() {
    return [
      {
        /* Baseline security headers on every response. No Content-Security-Policy yet: a wrong
           one can silently break Sentry, Analytics, the Dodo checkout redirect or Supabase
           without failing any test, since none of those run against real keys here. Add one
           once those are live and can be checked against the real site. */
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
