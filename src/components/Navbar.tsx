"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { name: "Home", href: "/" },
  { name: "Team", href: "/team" },
  { name: "Testimonials", href: "/testimonials" },
  { name: "Mutual Funds", href: "/mutual-funds" },
  { name: "Funds", href: "/funds" },
  { name: "Calculators", href: "/calculators" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300",
        isScrolled ? "glass py-3" : "bg-transparent py-5"
      )}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
        <Link href="/" className="flex flex-col items-start gap-1">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Klarity Edge Logo" className="w-10 h-10 object-contain" />
            <span className="text-3xl md:text-4xl font-extrabold tracking-tighter font-serif text-primary">
              KLARITY <span className="text-secondary">EDGE</span> LLP
            </span>
          </div>
          <span className="text-[10px] md:text-xs tracking-[0.2em] uppercase text-gray-600 font-medium mt-1">
            CLARITY TODAY • PROSPERITY TOMORROW
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === link.href ? "text-primary" : "text-gray-700"
              )}
            >
              {link.name}
            </Link>
          ))}
          <Link
            href="/contact"
            className="px-5 py-2.5 rounded-full bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold transition-all shadow-[0_0_15px_rgba(242,169,0,0.4)] hover:shadow-[0_0_25px_rgba(242,169,0,0.6)]"
          >
            Get Started
          </Link>
        </nav>

        {/* Mobile Nav Toggle */}
        <button
          className="md:hidden text-gray-600 hover:text-gray-900"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav Menu */}
      {isOpen && (
        <div className="md:hidden absolute top-full left-0 w-full glass border-t border-gray-200/50 flex flex-col p-4 space-y-4 animate-fade-in">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                "text-base font-medium px-4 py-2 rounded-lg transition-colors",
                pathname === link.href ? "bg-gray-100 text-primary" : "text-gray-600 hover:bg-gray-50"
              )}
            >
              {link.name}
            </Link>
          ))}
          <Link
            href="/contact"
            onClick={() => setIsOpen(false)}
            className="text-center px-5 py-3 mt-4 rounded-full bg-primary text-white font-semibold shadow-lg"
          >
            Get Started
          </Link>
        </div>
      )}
    </header>
  );
}
