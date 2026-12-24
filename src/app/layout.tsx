import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Manrope } from "next/font/google";
import { PointerGlow } from "@/components/PointerGlow";
import { Providers } from "@/components/Providers";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
});

function siteOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ?? "";
  const raw = explicit || vercel || "https://depsnote.vercel.app";
  return raw.startsWith("http://") || raw.startsWith("https://") ? raw : `https://${raw}`;
}

const siteUrl = siteOrigin();
const previewImage = new URL("/og.jpg", siteUrl).toString();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Depsnote",
  description: "A dated note of what a package version looked like, with a proof you can check later.",
  openGraph: {
    title: "Depsnote",
    description: "A dated note of what a package version looked like, with a proof you can check later.",
    images: [{ url: previewImage, width: 1200, height: 630, type: "image/jpeg" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [previewImage],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable} ${plex.variable}`}>
      <head>
        <meta property="og:title" content="Depsnote" />
        <meta property="og:description" content="A dated note of what a package version looked like, with a proof you can check later." />
        <meta property="og:image" content={previewImage} />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={previewImage} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <PointerGlow />
        <Providers>
          <div className="shell">
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
