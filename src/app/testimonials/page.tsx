import type { Metadata } from "next";
import TestimonialsShowcase from "@/components/TestimonialsShowcase";

export const metadata: Metadata = {
  title: "Client Testimonials | Klarity Edge LLP",
  description:
    "Read experiences from investors working with Klarity Edge LLP across India.",
};

export default function TestimonialsPage() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-12 flex-1 z-10">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4 font-serif">
          What Our <span className="text-secondary">Clients Say</span>
        </h1>
        <p className="text-lg sm:text-xl text-gray-700 max-w-2xl mx-auto">
          Trusted by investors across India to navigate systematic investment planning.
        </p>
      </div>

      <div className="text-center mb-10">
        <p className="text-2xl sm:text-3xl font-bold text-secondary mb-1">
          20+ Years Combined Founder Experience
        </p>
        <p className="text-gray-700 text-sm sm:text-base">
          Focused on clarity, process, and long-term discipline
        </p>
      </div>

      <TestimonialsShowcase />

      <p className="mt-10 text-center text-xs text-gray-500 italic">
        Disclaimer: Client experiences shared are individual perspectives and do not constitute investment advice or a promise of returns. Mutual Fund investments are subject to market risks, read all scheme related documents carefully.
      </p>
    </div>
  );
}
