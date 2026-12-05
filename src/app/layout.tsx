
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),

  title: {
    default: "Bobasnacks | Fresh Food & Easy Online Ordering",
    template: "%s | Bobasnacks",
  },

  description:
    "Order delicious burgers, pizza, pasta and more from Bobasnacks. Enjoy easy online ordering for pickup and delivery in Dubai, UAE.",

  applicationName: "Bobasnacks",

  openGraph: {
    title: "Bobasnacks | Fresh Food & Easy Online Ordering",
    description:
      "Discover delicious food and order online for pickup or delivery in Dubai.",
    siteName: "Bobasnacks",
    type: "website",
    locale: "en_AE",
  },

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8fafc",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
