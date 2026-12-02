import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { WHATSAPP_URL } from "@/config/contact";

interface WhatsAppMenuProps {
  variant?: "pill" | "card" | "compact";
  className?: string;
}

export default function WhatsAppMenu({
  variant = "pill",
  className,
}: WhatsAppMenuProps) {
  if (variant === "card") {
    return (
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "w-full glass-card p-6 border border-[#25D366]/30 bg-gradient-to-r from-[#25D366]/5 to-transparent hover:bg-[#25D366]/10 transition-colors flex items-center justify-between group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]",
          className
        )}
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
            Chat directly with our advisory team on WhatsApp.
          </p>
        </div>
      </a>
    );
  }

  if (variant === "compact") {
    return (
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact on WhatsApp"
        className={cn(
          "inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-semibold shadow-lg transition-all text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary shrink-0",
          className
        )}
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
    );
  }

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "px-7 py-4 rounded-full border-2 border-[#16a34a]/35 bg-white/90 hover:bg-[#25D366]/10 text-[#15803d] text-lg font-bold transition-all flex items-center justify-center gap-2 w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a]",
        className
      )}
    >
      <MessageCircle size={20} aria-hidden="true" />
      <span>Contact on WhatsApp</span>
    </a>
  );
}
