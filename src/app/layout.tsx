import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const space = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://rakitin.local"),
  title: {
    default: "Rakitin — Build your dream PC",
    template: "%s · Rakitin",
  },
  description:
    "PC builder with a full component catalog, automatic compatibility checks, power estimates, and up-to-date market prices.",
  keywords: ["pc builder", "pc parts", "component catalog", "pc prices", "pc compatibility"],
  openGraph: {
    title: "Rakitin — Build your dream PC",
    description:
      "Pick components, check compatibility, and see the total price update live. All in one workspace.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${space.variable} ${mono.variable}`}>
      <body>
        <SiteHeader />
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
