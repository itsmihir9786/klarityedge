"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MobileStickyCta() {
  const pathname = usePathname();

  if (pathname === "/start" || pathname === "/qr") {
    return null;
  }

  return (
    <Link
      href="/contact"
      className="md:hidden fixed bottom-4 left-4 right-4 z-40 px-6 py-3 rounded-full bg-primary hover:bg-primary-light text-white font-semibold shadow-lg transition-all text-center"
    >
      Get Started
    </Link>
  );
}
