"use client";

import { motion } from "framer-motion";
import { Link, Share2 } from "lucide-react";

// Easily editable team data array
const teamMembers = [
  {
    name: "Aniruddha Kulkarni",
    role: "Co-Founder & Partner",
    bio: "Aniruddha Kulkarni is a Chartered Management Accountant and Co-Founder at Klarity Edge LLP with over 16 years of corporate finance controlling experience. In 2020, he transitioned from the corporate world to focus on personal finance, helping individuals and families create structured, goal-oriented investment strategies and mutual fund portfolios rather than simply pushing financial products. Today, he advises more than 200 families, leveraging his deep background in financial planning and analysis to deliver tailored investment roadmaps that help clients achieve long-term clarity, discipline, and ultimate financial freedom.",
    imageUrl: "/team/aniruddha-kulkarni.jpeg",
  },
  {
    name: "Vishwajit Yadav",
    role: "Co-Founder & Partner",
    bio: "Business and result oriented Chartered Management Accountant with over 17 years of experience in finance controlling function, core domain specialization in Project evaluation, Leading financial budgeting and planning, operational governance, setting up financial controls & transforming financial reporting that enables organization to achieve their tactical and strategic objectives.",
    imageUrl: "/team/vishwajit-yadav.jpeg",
  },
  {
    name: "Harshada Toke",
    role: "Co-Founder & Partner",
    bio: "20+ years of experience across finance, treasury operations, compliance, and business process management. Commerce graduate, University of Mumbai. SAP FICO certified, with prior experience at Agfa Healthcare India, Cipla, Madison Communications, Lanxess India, and GE Countrywide Financial Services. At Klarity Edge, she leads client onboarding, process governance, financial controls, compliance support, and investor communication.",
    imageUrl: "/team/harshada-toke.jpeg",
  }
];

export default function TeamPage() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-16"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4 font-serif">Meet the <span className="text-secondary">Team</span></h1>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          The experienced professionals guiding your investment journey at Klarity Edge LLP.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {teamMembers.map((member, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="glass-card overflow-hidden group transition-all duration-300 border-2 border-secondary/20 hover:border-secondary/50 hover:shadow-[0_0_30px_rgba(242,169,0,0.15)]"
          >
            <div className="aspect-square w-full relative overflow-hidden bg-surface flex items-center justify-center">
              <img src={member.imageUrl} alt={member.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-6 relative bg-white">
              <h3 className="text-2xl font-bold text-primary mb-1">{member.name}</h3>
              <p className="text-secondary font-bold mb-4 uppercase tracking-wider text-xs">{member.role}</p>
              <p className="text-gray-700 text-sm mb-6 leading-relaxed">
                {member.bio}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
