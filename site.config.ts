export const siteConfig = {
  name: "SEU CampusMate",
  shortName: "CampusMate",
  description:
    "A student companion app for Southeast University offering class routine widgets, CGPA and attendance calculators, faculty reviews, forums, and academic tools.",
  tagline: "Your Academic Companion",
  url: "https://campusmate.app",

  playStoreUrl: "https://play.google.com/store/apps/details?id=com.apppulse.seu&hl=en",

  navLinks: [
    { label: "Home", href: "/" },
    { label: "Features", href: "/#features" },
    { label: "Tools", href: "/tools" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ] as const,

  quickLinks: [
    { href: "/tools", label: "All tools" },
    { href: "/tools/cgpa-calculator", label: "CGPA Calculator" },
    { href: "/tools/attendance-calculator", label: "Attendance Tracker" },
    { href: "/tools/question-bank", label: "Question Bank" },
    { href: "/tools/assessment-tracking", label: "Assessment Tracking" },
    { href: "/tools/coverpage", label: "Cover Page Generator" },
  ] as const,

  supportLinks: [
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact Us" },
    { href: "/bus", label: "Bus Routes" },
  ] as const,

  // Rendered in the footer "Legal" column. Kept here (not in the navbar) so Paddle's
  // domain review finds Pricing + the required policies "accessible via navigation".
  legalLinks: [
    { href: "/pricing", label: "Pricing" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/refund-policy", label: "Refund Policy" },
  ] as const,

  business: {
    legalName: "SEU CampusMate",
    supportEmail: "hellojubairmoaj@gmail.com",
    // One-time (lifetime) Premium purchase — keep in sync with your Paddle catalog.
    price: "9.99",
    currency: "USD",
    refundWindowDays: "14",
  },

  social: {
    github: "https://github.com/sayeedjoy/seucampusmate-web",
    email: "mailto:hellojubairmoaj@gmail.com",
  },

  openGraph: {
    defaultImage: "/brand/og.jpg",
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: "SEU CampusMate: your whole campus, in one app. The app's home screen in front of the Southeast University building at night",
  },
} as const;

export type SiteConfig = typeof siteConfig;
