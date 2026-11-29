"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import WhatsAppMenu from "@/components/WhatsAppMenu";

export default function MobileStickyCta() {
  const pathname = usePathname();

  if (pathname === "/start" || pathname === "/qr") {
    return null;
  }

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-40 flex items-center gap-2">
      <Link
        href="/contact"
        className="flex-1 px-5 py-3 rounded-full bg-primary hover:bg-primary-light text-white font-semibold shadow-lg transition-all text-center text-sm"
      >
        Get Started
      </Link>
      <WhatsAppMenu variant="compact" direction="up" />
    </div>
  );
}
