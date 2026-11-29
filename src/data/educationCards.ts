export interface EducationCardItem {
  id: string;
  title: string;
  summary: string;
  href?: string;
}

export const EDUCATION_CARDS: EducationCardItem[] = [
  {
    id: "sip",
    title: "What is a SIP?",
    summary:
      "A Systematic Investment Plan (SIP) allows you to invest a fixed amount regularly into mutual funds. Investing consistently helps average out purchase costs across market cycles and supports disciplined long-term wealth building.",
    href: "/calculators",
  },
  {
    id: "swp",
    title: "What is a SWP?",
    summary:
      "A Systematic Withdrawal Plan (SWP) lets you withdraw a fixed amount at regular intervals from your mutual fund corpus. It is commonly used to create steady retirement or supplementary cash flow while the remaining units stay invested.",
    href: "/calculators",
  },
  {
    id: "lumpsum",
    title: "What is Lumpsum Investing?",
    summary:
      "Lumpsum investing means deploying a one-time surplus amount—such as a bonus or sale proceeds—into a mutual fund scheme at once. Matching the asset category to your time horizon helps manage short-term market volatility.",
    href: "/calculators",
  },
  {
    id: "elss",
    title: "What is ELSS?",
    summary:
      "Equity Linked Savings Schemes (ELSS) are diversified equity mutual funds that offer tax deductions up to ₹1.5 lakh under Section 80C (old tax regime). They carry a statutory 3-year lock-in period—the shortest among traditional 80C options.",
    href: "/calculators",
  },
  {
    id: "mutual-fund",
    title: "What is a Mutual Fund?",
    summary:
      "A mutual fund pools money from multiple investors to invest across equities, debt, or hybrid instruments managed by SEBI-registered fund houses. It offers built-in diversification, professional research, and liquidity based on daily NAV.",
    href: "/mutual-funds",
  },
  {
    id: "sif",
    title: "What is SIF?",
    summary:
      "Specialized Investment Funds (SIF) sit between traditional mutual funds and PMS, offering differentiated strategies under SEBI's regulatory framework. They are designed for eligible investors seeking structured risk-return mandates.",
    href: "/start",
  },
  {
    id: "pms",
    title: "What is PMS?",
    summary:
      "Portfolio Management Services (PMS) provide individually managed portfolios of stocks or fixed-income securities tailored to an investor's mandate, with a SEBI-prescribed minimum ticket size of ₹50 lakh.",
    href: "/start",
  },
  {
    id: "aif",
    title: "What is AIF?",
    summary:
      "Alternative Investment Funds (AIF) are privately pooled vehicles investing in specialized avenues such as private equity, venture debt, or long-short strategies, subject to SEBI minimum investment norms and eligibility criteria.",
    href: "/start",
  },
  {
    id: "compounding",
    title: "What is Compounding?",
    summary:
      "Compounding happens when the returns generated on your investments stay invested and earn returns of their own over time. Starting early and remaining patient gives compounding a longer runway to work.",
    href: "/calculators",
  },
];
