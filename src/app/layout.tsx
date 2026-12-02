import {
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  SOCIAL_IMAGE,
} from "@/constants/seo";

import type { Metadata } from "next";
import { Hanken_Grotesk, Knewave } from "next/font/google";

import "./globals.css";

/*
 * The design is set in HK Grotesk, which isn't on Google Fonts; Hanken
 * Grotesk is its open-source successor and matches it at these sizes.
 */
// No `weight`: Hanken Grotesk is a variable font. Asking for static weights
// makes Google Fonts answer with extensionless `/l/font?kit=…` URLs, which
// Next 15.4's loader cannot fingerprint.
const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-hanken-grotesk",
});

const knewave = Knewave({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-knewave",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    images: [SOCIAL_IMAGE],
    siteName: "nwHacks",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SOCIAL_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${hankenGrotesk.variable} ${knewave.variable} antialiased`}
    >
      <body className={hankenGrotesk.className}>{children}</body>
    </html>
  );
}
