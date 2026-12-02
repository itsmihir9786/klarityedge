"use client";

import { useState, useRef, useEffect, type KeyboardEvent } from "react";
import { MessageCircle, ChevronDown, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { WHATSAPP_NUMBER } from "@/config/contact";

export { WHATSAPP_NUMBER };

export interface WhatsAppOption {
  id: string;
  label: string;
  prefill: string;
}

export const WHATSAPP_OPTIONS: WhatsAppOption[] = [
  {
    id: "sip",
    label: "Start a SIP",
    prefill: "Hi Klarity Edge LLP, I am interested in starting a SIP. Please guide me.",
  },
  {
    id: "review",
    label: "Review my existing investments",
    prefill: "Hi Klarity Edge LLP, I would like to review my existing investments.",
  },
  {
    id: "lumpsum",
    label: "Invest Lump-sum",
    prefill: "Hi Klarity Edge LLP, I would like guidance on making a lump-sum investment.",
  },
  {
    id: "sif-aif-pms",
    label: "SIF / AIF / PMS enquiry",
    prefill: "Hi Klarity Edge LLP, I would like to enquire about SIF / AIF / PMS offerings.",
  },
  {
    id: "insurance",
    label: "Life / Term insurance",
    prefill: "Hi Klarity Edge LLP, I am looking for guidance on Life / Term insurance.",
  },
  {
    id: "general",
    label: "General enquiry",
    prefill: "Hi Klarity Edge LLP, I have a general enquiry and would like to connect with your team.",
  },
];

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message.trim())}`;
}

interface WhatsAppMenuProps {
  variant?: "pill" | "card" | "compact";
  direction?: "down" | "up";
  className?: string;
}

export default function WhatsAppMenu({
  variant = "pill",
  direction = "down",
  className,
}: WhatsAppMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative inline-block text-left", variant === "card" && "w-full", className)}
      onKeyDown={handleMenuKeyDown}
    >
      {variant === "card" ? (
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={isOpen}
          aria-haspopup="true"
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-full glass-card p-6 border border-[#25D366]/30 bg-gradient-to-r from-[#25D366]/5 to-transparent hover:bg-[#25D366]/10 transition-colors flex items-center justify-between group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
        >
          <div>
            <span className="text-[#16a34a] font-bold text-lg flex items-center gap-2">
              <MessageCircle
                size={24}
                className="group-hover:scale-110 transition-transform"
                aria-hidden="true"
              />
              Connect via WhatsApp
            </span>
            <p className="text-gray-600 text-sm mt-1">
              Choose a topic to connect directly with our advisory team.
            </p>
          </div>
          <ChevronDown
            size={20}
            className={cn(
              "text-[#16a34a] transition-transform shrink-0",
              isOpen && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>
      ) : variant === "compact" ? (
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-label="WhatsApp contact options"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-semibold shadow-lg transition-all text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary shrink-0"
        >
          <MessageCircle size={18} aria-hidden="true" />
          <span>WhatsApp</span>
          <ChevronDown
            size={15}
            className={cn("transition-transform", isOpen && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={isOpen}
          aria-haspopup="true"
          onClick={() => setIsOpen((prev) => !prev)}
          className="px-7 py-4 rounded-full border-2 border-[#16a34a]/35 bg-white/90 hover:bg-[#25D366]/10 text-[#15803d] text-lg font-bold transition-all flex items-center justify-center gap-2 w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a]"
        >
          <MessageCircle size={20} aria-hidden="true" />
          <span>Contact on WhatsApp</span>
          <ChevronDown
            size={18}
            className={cn("transition-transform", isOpen && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      )}

      {isOpen && (
        <div
          role="region"
          aria-label="WhatsApp topics"
          className={cn(
            "z-50 w-72 sm:w-80 rounded-2xl bg-white border border-gray-200 shadow-2xl p-2 text-left",
            direction === "up"
              ? "fixed bottom-20 right-4"
              : "absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 mt-2",
            variant === "card" && direction === "down" && "w-full sm:w-full"
          )}
        >
          <div className="px-3 py-2 border-b border-gray-100">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Start a WhatsApp Chat
            </p>
          </div>

          <ul className="py-1 space-y-0.5" role="menu">
            {WHATSAPP_OPTIONS.map((option) => (
              <li key={option.id} role="none">
                <a
                  role="menuitem"
                  href={buildWhatsAppUrl(option.prefill)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-primary hover:bg-surface hover:text-[#15803d] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  <span>{option.label}</span>
                  <ArrowRight size={14} className="text-gray-400 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
