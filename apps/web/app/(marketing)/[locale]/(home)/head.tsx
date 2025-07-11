import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Money Tools Made Simple | Smart Financial Decisions",
  description: "Make confident financial decisions with our beautiful, intelligent calculators designed for the modern world. Try EMI Calculator, Budget Analyzer, FIRE Calculator, and more!",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico"
  },
  openGraph: {
    title: "Money Tools Made Simple | Smart Financial Decisions",
    description: "Make confident financial decisions with our beautiful, intelligent calculators designed for the modern world. Try EMI Calculator, Budget Analyzer, FIRE Calculator, and more!",
    url: "https://ztlkzzuklxuzgesuhakd.supabase.co", // Replace with your production URL
    siteName: "Money Tools",
    images: [
      {
        url: "/og-image.png", // Add this image to your public folder for best results
        width: 1200,
        height: 630,
        alt: "Money Tools Landing Page"
      }
    ],
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Money Tools Made Simple | Smart Financial Decisions",
    description: "Make confident financial decisions with our beautiful, intelligent calculators designed for the modern world.",
    images: ["/og-image.png"]
  }
};
