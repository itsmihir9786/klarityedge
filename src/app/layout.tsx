import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { cn } from "@/lib/utils";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter", 
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Klarity Edge LLP | Mutual Fund Investment Advisory",
  description: "Your trusted mutual fund investment partner. Start your SIP journey with expert guidance from Klarity Edge LLP.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(inter.variable, playfair.variable, "font-sans min-h-screen flex flex-col relative overflow-x-hidden")}>
        {/* Background gradient effects */}
        <div className="fixed inset-0 -z-10 bg-background">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px] animate-pulse-slow"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/10 blur-[120px] animate-pulse-slow" style={{ animationDelay: "2s" }}></div>
          {/* Logo watermark background */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[3%] pointer-events-none">
            <img src="/logo.png" alt="Klarity Edge Logo" className="w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] object-contain" />
          </div>
          {/* Subtle gradient overlays for color grading */}
          <div className="absolute inset-0 bg-gradient-to-br from-surface/50 via-transparent to-surface/50 pointer-events-none"></div>
          <div className="absolute top-0 left-0 w-full h-[30%] bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-full h-[30%] bg-gradient-to-t from-blue-500/5 to-transparent pointer-events-none"></div>
        </div>
        
        <Navbar />
        <main className="flex-1 pt-24 pb-12 flex flex-col">
          {children}
        </main>
        
        {/* Mobile Sticky CTA */}
        <Link
          href="/contact"
          className="md:hidden fixed bottom-4 left-4 right-4 z-40 px-6 py-3 rounded-full bg-primary hover:bg-primary-dark text-white font-semibold shadow-lg transition-all text-center"
        >
          Get Started
        </Link>
        
        <Footer />
      </body>
    </html>
  );
}
