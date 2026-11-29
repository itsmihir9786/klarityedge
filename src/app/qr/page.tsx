import type { Metadata } from "next";
import Link from "next/link";
import { Download, ExternalLink, Printer } from "lucide-react";

const TARGET_URL =
  "https://www.klarityedgellp.com/start?utm_source=qr&utm_medium=offline&utm_campaign=questionnaire";

export const metadata: Metadata = {
  title: "Questionnaire QR Code | Klarity Edge LLP",
  description: "Printable high-resolution QR code for the Klarity Edge LLP client questionnaire.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function QrCodePage() {
  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-10 flex-1 z-10 flex flex-col items-center justify-center">
      <div className="glass-card p-6 sm:p-10 w-full text-center border-t-4 border-secondary">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-secondary mb-2">
            Klarity Edge LLP • Offline Print Asset
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-primary font-serif mb-2">
            Scan to Get Started
          </h1>
          <p className="text-sm text-gray-600 max-w-md mx-auto">
            High-resolution QR code (1024×1024 PNG &amp; vector SVG, Error Correction H) for business cards, brochures, and office standees.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-inner inline-flex flex-col items-center justify-center mx-auto mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/qr/klarity-start-qr.svg"
            alt="QR code linking to Klarity Edge LLP questionnaire at /start"
            width={320}
            height={320}
            className="w-64 h-64 sm:w-80 sm:h-80 object-contain"
          />
          <p className="mt-3 text-xs font-medium text-gray-500 break-all max-w-xs">
            {TARGET_URL}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
          <a
            href="/qr/klarity-start-qr.png"
            download="klarity-start-qr.png"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-light text-white font-semibold transition-all shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"
          >
            <Download size={18} aria-hidden="true" />
            Download PNG (1024×1024)
          </a>
          <a
            href="/qr/klarity-start-qr.svg"
            download="klarity-start-qr.svg"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-secondary hover:bg-secondary-hover text-white font-semibold transition-all shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Download size={18} aria-hidden="true" />
            Download SVG (Vector)
          </a>
        </div>

        <div className="pt-4 border-t border-gray-200 flex flex-wrap items-center justify-center gap-4 text-xs text-gray-600">
          <span className="inline-flex items-center gap-1.5">
            <Printer size={14} aria-hidden="true" />
            Print-ready 4-module quiet zone
          </span>
          <Link
            href="/start?utm_source=qr&utm_medium=offline&utm_campaign=questionnaire"
            className="inline-flex items-center gap-1 font-semibold text-primary hover:text-secondary underline underline-offset-2"
          >
            Preview /start Page
            <ExternalLink size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
