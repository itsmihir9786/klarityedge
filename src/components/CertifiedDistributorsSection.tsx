import Link from "next/link";
import { ArrowRight, ShieldCheck, Briefcase, Layers, Scale, AlertTriangle } from "lucide-react";
import { getFilledDistributorCredentials } from "@/config/credentials";

const SPECIALIZED_PRODUCTS = [
  {
    code: "SIF",
    title: "Specialized Investment Funds (SIF)",
    desc: "Structured strategies positioned between traditional mutual funds and PMS under SEBI's regulatory framework for eligible investors.",
    icon: Layers,
  },
  {
    code: "AIF",
    title: "Alternative Investment Funds (AIF)",
    desc: "Privately pooled investment vehicles across Category I, II, and III mandates tailored to qualified investors.",
    icon: Scale,
  },
  {
    code: "PMS",
    title: "Portfolio Management Services (PMS)",
    desc: "Customized, separately managed equity or fixed-income portfolios managed to an individual investment mandate.",
    icon: Briefcase,
  },
];

interface CertifiedDistributorsSectionProps {
  compact?: boolean;
}

export default function CertifiedDistributorsSection({
  compact = false,
}: CertifiedDistributorsSectionProps) {
  const filledCredentials = getFilledDistributorCredentials();

  if (compact) {
    return (
      <section className="w-full max-w-7xl mx-auto px-4 py-8 z-10">
        <div className="glass-card p-6 sm:p-8 border-l-4 border-l-secondary bg-white/90">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                <ShieldCheck size={16} aria-hidden="true" />
                Specialized Solutions
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-primary font-serif">
                Certified distributors for SIF, AIF and PMS
              </h2>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                Explore Specialized Investment Funds (SIF), Alternative Investment Funds (AIF), and Portfolio Management Services (PMS) tailored to eligible investors. Minimum ticket sizes, eligibility, and risks are explained by our advisor before onboarding.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                href="/sif-aif-pms"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-primary/20 text-primary hover:bg-surface font-semibold text-sm transition-colors"
              >
                Learn About SIF / AIF / PMS
              </Link>
              <Link
                href="/start"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-secondary hover:bg-secondary-hover text-white font-semibold text-sm transition-all shadow-md"
              >
                Get Started
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-12 z-10">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-xs sm:text-sm font-medium text-primary mb-4">
          <ShieldCheck size={16} className="text-secondary" aria-hidden="true" />
          Specialized Investment Solutions
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary font-serif mb-4">
          Certified distributors for{" "}
          <span className="text-secondary">SIF, AIF and PMS</span>
        </h1>
        <p className="text-base sm:text-lg text-gray-700 max-w-2xl mx-auto">
          Beyond standard mutual funds, we assist eligible investors in evaluating and accessing specialized investment mandates aligned with their long-term objectives.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {SPECIALIZED_PRODUCTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.code}
              className="glass-card p-6 border-t-4 border-t-secondary bg-white flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-primary text-secondary flex items-center justify-center mb-4">
                  <Icon size={24} aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold text-primary mb-2 font-serif">
                  {item.title}
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {filledCredentials.length > 0 && (
        <div className="glass-card p-6 mb-8 bg-white/90">
          <h2 className="text-lg font-bold text-primary mb-4">
            Certification &amp; Empanelment Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filledCredentials.map((cred) => (
              <div
                key={cred.product}
                className="p-4 rounded-xl bg-surface border border-gray-200 text-sm space-y-1"
              >
                <p className="font-bold text-primary">{cred.product}</p>
                <p className="text-gray-700">{cred.certificationName}</p>
                <p className="text-xs text-gray-600 font-mono">
                  ID / ARN: {cred.registrationOrArnId}
                </p>
                {cred.validity.trim() && (
                  <p className="text-xs text-gray-500">
                    Validity: {cred.validity}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-secondary/10 border border-secondary/30 flex items-start gap-4 mb-10">
        <AlertTriangle className="text-secondary shrink-0 mt-0.5" size={22} aria-hidden="true" />
        <div className="space-y-1.5 text-sm text-gray-700 leading-relaxed">
          <p className="font-bold text-primary">Important Risk &amp; Eligibility Disclosure</p>
          <p>
            SIF, AIF, and PMS products carry distinct regulatory structures, liquidity constraints, concentration risks, and statutory minimum ticket sizes. Minimum ticket sizes, investor eligibility criteria, fee structures, and product-specific risks will be explained in detail by your advisor prior to any investment decision.
          </p>
          <p className="text-xs text-gray-600 italic">
            Mutual Fund and market-linked investments are subject to market risks, read all scheme/offer related documents carefully.
          </p>
        </div>
      </div>

      <div className="glass-card p-8 text-center">
        <h2 className="text-2xl font-bold text-primary font-serif mb-3">
          Interested in SIF, AIF, or PMS?
        </h2>
        <p className="text-gray-700 max-w-xl mx-auto mb-6 text-sm sm:text-base">
          Share your requirements through our quick questionnaire and our advisory team will walk you through eligibility, minimums, and product suitability.
        </p>
        <Link
          href="/start"
          className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-secondary hover:bg-secondary-hover text-white font-bold transition-all shadow-[0_0_15px_rgba(242,169,0,0.4)] hover:shadow-[0_0_25px_rgba(242,169,0,0.6)]"
        >
          Start Your Enquiry
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
