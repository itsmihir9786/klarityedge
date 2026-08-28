"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Building2, Filter, Info } from "lucide-react";

interface Company {
  name: string;
  sector: string;
  cap: string;
}

export default function MarketCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCap, setSelectedCap] = useState<string>("All");
  const [selectedSector, setSelectedSector] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // Load companies data from JSON file
    fetch("/data/marketCapCompanies.json")
      .then(res => res.json())
      .then(data => setCompanies(data.companies))
      .catch(err => console.error("Failed to load companies data:", err));
  }, []);

  const capSizes = ["All", "Large", "Mid", "Small"];
  const sectors = ["All", ...Array.from(new Set(companies.map(c => c.sector)))];

  const filteredCompanies = companies.filter(company => {
    const matchesCap = selectedCap === "All" || company.cap === selectedCap;
    const matchesSector = selectedSector === "All" || company.sector === selectedSector;
    const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCap && matchesSector && matchesSearch;
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <div className="flex items-center justify-center mb-4">
          <Building2 className="text-secondary mr-3" size={40} />
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 font-serif">
            Market Cap <span className="text-secondary">Companies</span>
          </h1>
        </div>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          Reference list of Nifty 50, Nifty Midcap 150, and Nifty Smallcap 250 constituent companies
        </p>
      </motion.div>

      {/* Info Notice */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass-card p-6 mb-8 bg-primary/10 border-primary/30"
      >
        <div className="flex items-start gap-4">
          <Info className="text-primary shrink-0 mt-1" size={24} />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Important Note</h3>
            <p className="text-gray-700 text-sm leading-relaxed">
              This list reflects the most recent index reconstitution and should be manually refreshed twice yearly when NSE announces index changes. 
              This is informational reference content only — no live pricing or financial ratios are included. 
              For live equity market data, a separate data API would be required, which is out of scope for this feature.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-card p-6 mb-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50"
              suppressHydrationWarning
            />
          </div>

          {/* Cap Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              value={selectedCap}
              onChange={(e) => setSelectedCap(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50"
              suppressHydrationWarning
            >
              {capSizes.map(cap => (
                <option key={cap} value={cap}>{cap} Cap</option>
              ))}
            </select>
          </div>

          {/* Sector Filter */}
          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="w-full px-4 py-2 bg-white/50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50"
            suppressHydrationWarning
          >
            {sectors.map(sector => (
              <option key={sector} value={sector}>{sector}</option>
            ))}
          </select>
        </div>
      </motion.div>

      {/* Results */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="glass-card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-primary/10">
                <th className="text-left py-4 px-6 text-gray-900 font-semibold">Company Name</th>
                <th className="text-left py-4 px-6 text-gray-900 font-semibold">Sector</th>
                <th className="text-left py-4 px-6 text-gray-900 font-semibold">Market Cap</th>
              </tr>
            </thead>
            <tbody>
              {filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-gray-600">
                    No companies found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredCompanies.map((company, idx) => (
                  <motion.tr
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.02 }}
                    className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="py-4 px-6 text-gray-900 font-medium">{company.name}</td>
                    <td className="py-4 px-6 text-gray-700">{company.sector}</td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        company.cap === "Large"
                          ? "bg-green-100 text-green-700"
                          : company.cap === "Mid"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-orange-100 text-orange-700"
                      }`}>
                        {company.cap} Cap
                      </span>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8"
      >
        <div className="glass-card p-6 text-center">
          <p className="text-3xl font-bold text-primary">{companies.length}</p>
          <p className="text-sm text-gray-600 mt-1">Total Companies</p>
        </div>
        <div className="glass-card p-6 text-center">
          <p className="text-3xl font-bold text-secondary">
            {companies.filter(c => c.cap === "Large").length}
          </p>
          <p className="text-sm text-gray-600 mt-1">Large Cap</p>
        </div>
        <div className="glass-card p-6 text-center">
          <p className="text-3xl font-bold text-primary">
            {companies.filter(c => c.cap === "Mid").length + companies.filter(c => c.cap === "Small").length}
          </p>
          <p className="text-sm text-gray-600 mt-1">Mid + Small Cap</p>
        </div>
      </motion.div>

      {/* Disclaimer */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="mt-8 p-6 rounded-2xl bg-secondary/10 border border-secondary/30"
      >
        <p className="text-sm text-gray-700 italic text-center">
          This is informational reference content only. The list reflects index constituents as of the last reconstitution. 
          For investment decisions, please consult with a qualified financial advisor and conduct thorough research.
        </p>
      </motion.div>
    </div>
  );
}
