import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SplashScreen from "@/components/SplashScreen";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KlipraReels — DramaReels",
  description: "Your Next Drama Obsession. Platform nonton drama pendek vertikal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#171521] text-[#F7F5FA] selection:bg-[#F04E83] selection:text-white">
        <SplashScreen style="curtain">{children}</SplashScreen>
      </body>
    </html>
  );
}
