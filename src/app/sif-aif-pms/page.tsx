import type { Metadata } from "next";
import CertifiedDistributorsSection from "@/components/CertifiedDistributorsSection";

export const metadata: Metadata = {
  title: "SIF, AIF & PMS Solutions | Klarity Edge LLP",
  description:
    "Learn about Specialized Investment Funds (SIF), Alternative Investment Funds (AIF), and Portfolio Management Services (PMS) distributed by Klarity Edge LLP.",
};

export default function SifAifPmsPage() {
  return <CertifiedDistributorsSection />;
}
