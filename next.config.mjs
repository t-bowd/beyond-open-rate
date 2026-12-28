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
      // Matches /services only. The older /services/... addresses have their own rules.
      { source: "/services", destination: "/#services", permanent: true },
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
      // Pages that covered the same search were merged
      { source: "/klaviyo-agency-sydney", destination: "/klaviyo-sydney", permanent: true },
      { source: "/klaviyo-agency-brisbane", destination: "/klaviyo-brisbane", permanent: true },
      { source: "/activecampaign-consultant", destination: "/activecampaign-consultant-australia", permanent: true },
      { source: "/email-automation-agency", destination: "/email-automation-agency-australia", permanent: true },
      { source: "/email-marketing-agency-melbourne", destination: "/email-marketing-services-melbourne", permanent: true },
      { source: "/email-marketing-agency-brisbane", destination: "/email-marketing-services-brisbane", permanent: true },
      { source: "/email-marketing-agency-in-brisbane", destination: "/email-marketing-services-brisbane", permanent: true },
      { source: "/email-marketing-brisbane", destination: "/email-marketing-services-brisbane", permanent: true },
      { source: "/email-marketing-company-brisbane", destination: "/email-marketing-services-brisbane", permanent: true },
      { source: "/brisbane-email-marketing-management", destination: "/email-marketing-services-brisbane", permanent: true },
      { source: "/email-marketing-agency-perth", destination: "/email-lifecycle", permanent: true },
      { source: "/email-marketing-agency-adelaide", destination: "/email-lifecycle", permanent: true },
      { source: "/blog/migrate-mailchimp-to-klaviyo-complete-guide", destination: "/blog/how-to-migrate-from-mailchimp-to-klaviyo", permanent: true },
    ];
  },
};

export default nextConfig;
