/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // /contact is kept for old external links and goes to the booking page
      { source: "/contact", destination: "/strategy-session", permanent: false },
      { source: "/services/lifecycle-automation", destination: "/email-lifecycle", permanent: true },
      { source: "/services/campaign-management", destination: "/email-lifecycle", permanent: true },
      { source: "/services/copy-and-design", destination: "/email-lifecycle", permanent: true },
      { source: "/services/platform-and-crm-setup", destination: "/strategy-session", permanent: true },
      // The email strategy page was removed in favour of the free session
      { source: "/strategy", destination: "/strategy-session", permanent: true },
      // The separate email service pages were merged into one
      { source: "/retainer", destination: "/email-lifecycle", permanent: true },
      { source: "/audit", destination: "/email-lifecycle", permanent: true },
      { source: "/projects", destination: "/email-lifecycle", permanent: true },
      { source: "/foundations", destination: "/email-lifecycle", permanent: true },
    ];
  },
};

export default nextConfig;
