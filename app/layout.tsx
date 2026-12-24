import type { Metadata, Viewport } from "next";
import { Anybody, Hanken_Grotesk } from "next/font/google";
import { slogan } from "./content";
import "./globals.css";

const display = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});

const text = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

const description =
  "Ahmed Ali is a front-end developer in Cairo who builds fast, responsive web applications with React.js and Next.js.";

export const metadata: Metadata = {
  metadataBase: new URL("https://ahmed-ali-portfolio-nine.vercel.app"),
  title: "Ahmed Ali, Front-End Developer (React.js, Next.js)",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Ahmed Ali, Front-End Developer (React.js, Next.js)",
    description: slogan.join(" "),
    url: "/",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#060f0d" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${text.variable}`}>{children}</body>
    </html>
  );
}
