import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import QuestionnaireFlow from "@/components/questionnaire/QuestionnaireFlow";

export const metadata: Metadata = {
  title: "Get Started | Klarity Edge LLP",
  description:
    "Complete our quick 1-minute questionnaire to get personalized guidance on SIPs, lump-sum investments, portfolio reviews, SIF/AIF/PMS, or term insurance.",
  alternates: {
    canonical: "https://www.klarityedgellp.com/start",
  },
  openGraph: {
    title: "Get Started | Klarity Edge LLP",
    description:
      "Answer 5 quick questions so our advisory team at Klarity Edge LLP can guide your financial journey.",
    url: "https://www.klarityedgellp.com/start",
    siteName: "Klarity Edge LLP",
    type: "website",
  },
};

export default function StartPage() {
  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 sm:py-12 flex-1 z-10 flex flex-col justify-center">
      <div className="text-center mb-8">
        <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs sm:text-sm font-medium text-primary mb-4 backdrop-blur-sm">
          <span className="flex h-2 w-2 rounded-full bg-secondary mr-2" />
          1-Minute Advisory Questionnaire
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary font-serif mb-3">
          Clarity Starts <span className="text-secondary">Here</span>
        </h1>
        <p className="text-sm sm:text-base text-gray-700 max-w-lg mx-auto">
          Tell us a little about what you&apos;re looking for and our team will reach out with tailored guidance.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="glass-card p-8 text-center text-gray-600">
            Loading questionnaire...
          </div>
        }
      >
        <QuestionnaireFlow />
      </Suspense>

      <div className="mt-6 text-center text-xs text-gray-600 space-y-2 px-2">
        <p>
          Prefer direct contact or WhatsApp?{" "}
          <Link
            href="/contact"
            className="font-semibold text-primary hover:text-secondary underline underline-offset-2"
          >
            Visit our Contact page
          </Link>
        </p>
        <p className="italic text-gray-500">
          Disclaimer: Mutual Fund investments are subject to market risks, read all scheme related documents carefully.
        </p>
      </div>
    </div>
  );
}
