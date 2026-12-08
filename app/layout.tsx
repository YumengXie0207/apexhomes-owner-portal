import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

// The original used next/font/google, which fetches from fonts.googleapis.com
// at build time. That call is flaky on CI and broke the Vercel build, so the
// latin variable WOFF2 for each family is vendored under app/fonts instead.
// Same typefaces, same CSS variables, same rendering — no network at build.
const body = localFont({
  src: "./fonts/hanken-grotesk.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-body",
  display: "swap",
});

const display = localFont({
  src: "./fonts/schibsted-grotesk.woff2",
  weight: "500 600",
  style: "normal",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ApexHomes · Owner Portal",
  description:
    "Track your ADU from contract to keys — milestones, documents, payments and a direct line to your project manager.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body className="font-sans antialiased">
        {/* Sits above the fixed gradient/grain layers painted on <body>. */}
        <div className="relative z-[1]">{children}</div>
      </body>
    </html>
  );
}
