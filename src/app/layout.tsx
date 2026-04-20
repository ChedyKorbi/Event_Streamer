import type { Metadata } from "next";
import { Jost } from "next/font/google";
import "./globals.css";

const jost = Jost({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: {
    default: "Virtual Guest — Premium Private Event Streaming",
    template: "%s | Virtual Guest",
  },
  description:
    "Every loved one deserves a front-row seat. Virtual Guest is a premium, invitation-only live-streaming platform for weddings, baptisms, birthdays, and life's most meaningful celebrations.",
  keywords: [
    "live streaming",
    "wedding streaming",
    "private event streaming",
    "virtual attendance",
    "remote wedding guest",
  ],
  openGraph: {
    title: "Virtual Guest — Premium Private Event Streaming",
    description:
      "Every loved one deserves a front-row seat. Cinematic live streaming for life's most meaningful moments.",
    type: "website",
    locale: "en_US",
    siteName: "Virtual Guest",
  },
  twitter: {
    card: "summary_large_image",
    title: "Virtual Guest — Premium Private Event Streaming",
    description:
      "Every loved one deserves a front-row seat. Cinematic live streaming for life's most meaningful moments.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jost.variable}>
      <head>
        <meta name="theme-color" content="#09090B" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Jost:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
