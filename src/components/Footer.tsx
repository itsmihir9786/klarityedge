import Link from "next/link";
import { Building2, Calendar, MapPin } from "lucide-react";
import { ARN_LABEL } from "@/config/credentials";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-background pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          <div className="md:col-span-1">
            <Link href="/" className="flex flex-col items-start gap-1 mb-6">
              <div className="flex items-center gap-2">
                <img src="/logo.png" alt="Klarity Edge Logo" className="w-8 h-8 object-contain" />
                <span className="text-2xl font-bold tracking-tight font-serif text-primary">
                  KLARITY <span className="text-secondary">EDGE</span> LLP
                </span>
              </div>
              <span className="text-[10px] tracking-[0.2em] uppercase text-gray-600 font-medium mt-1">
                CLARITY TODAY • PROSPERITY TOMORROW
              </span>
            </Link>
            <p className="text-primary text-sm mb-6">
              Your trusted mutual fund investment partner. Start your SIP journey with expert guidance.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-500 hover:text-secondary transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
              </a>
              <a href="#" className="text-gray-500 hover:text-secondary transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
              </a>
              <a href="#" className="text-gray-500 hover:text-secondary transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="text-gray-900 font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li><Link href="/team" className="hover:text-secondary transition-colors">Our Team</Link></li>
              <li><Link href="/testimonials" className="hover:text-secondary transition-colors">Testimonials</Link></li>
              <li><Link href="/sif-aif-pms" className="hover:text-secondary transition-colors">SIF / AIF / PMS</Link></li>
              <li><Link href="/start" className="hover:text-secondary transition-colors">Get Started</Link></li>
              <li><Link href="/contact" className="hover:text-secondary transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-primary font-semibold mb-4">Registered Office</h4>
            <div className="text-sm text-primary flex items-start gap-3">
              <MapPin size={20} className="text-primary flex-shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                1103, Shankara CHS Ltd, Soman Sun CITI,<br />
                Near Siddhivinayak Hall, Birla College Road,<br />
                Kalyan (W), Dist. Thane, 421301
              </p>
            </div>
          </div>
        </div>

        {/* 2-Column Registration & Incorporation Row */}
        <div className="border-t border-secondary/30 pt-6 pb-8 mb-6 flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16">
          <div className="flex items-center gap-3 text-primary text-sm font-medium">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-secondary">
              <Building2 size={20} />
            </div>
            <span>{ARN_LABEL}</span>
          </div>
          <div className="flex items-center gap-3 text-primary text-sm font-medium">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-secondary">
              <Calendar size={20} />
            </div>
            <span>Date of Incorporation: 6th July 2026</span>
          </div>
        </div>
        
        <div className="border-t border-gray-200 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
            <p className="text-gray-600 text-sm">
              © {new Date().getFullYear()} Klarity Edge LLP. All rights reserved.
            </p>
          </div>
          <div className="text-xs text-gray-500 space-y-2">
            <p className="text-gray-700">
              Klarity Edge LLP is a distributor partner empanelled with Prudent Corporate Advisory Services Ltd. (AMFI-registered Mutual Fund Distributor).
            </p>
            <p className="text-gray-600 italic">
              Disclaimer: Mutual Fund investments are subject to market risks, read all scheme related documents carefully.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
