"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { isValidPhoneNumber } from "libphonenumber-js";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, MessageCircle, Send, ArrowRight } from "lucide-react";

// Lead form schema
const leadSchema = z.object({
  fullname: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  phone: z.string().refine((val) => {
    try {
      return isValidPhoneNumber(val, "IN");
    } catch {
      return false;
    }
  }, "Please enter a valid Indian phone number (e.g. 9876543210)."),
});

// Inquiry form schema
const inquirySchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  message: z.string().min(10, "Message must be at least 10 characters long."),
});

type LeadFormData = z.infer<typeof leadSchema>;
type InquiryFormData = z.infer<typeof inquirySchema>;

export default function ContactPage() {
  // Lead State
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [leadStatus, setLeadStatus] = useState<"idle" | "success" | "error">("idle");
  const [leadError, setLeadError] = useState("");

  const {
    register: registerLead,
    handleSubmit: handleLeadSubmit,
    reset: resetLead,
    formState: { errors: leadErrors },
    watch: watchLead
  } = useForm<LeadFormData>({ resolver: zodResolver(leadSchema), mode: "onChange" });

  const leadName = watchLead("fullname");
  const leadPhone = watchLead("phone");

  const onLeadSubmit = async (data: LeadFormData) => {
    setIsSubmittingLead(true);
    setLeadStatus("idle");
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to submit form.");
      setLeadStatus("success");
      resetLead();
    } catch (err: unknown) {
      setLeadStatus("error");
      setLeadError(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmittingLead(false);
    }
  };
  
  // Inquiry Submission
  const [isInquirySubmitting, setIsInquirySubmitting] = useState(false);
  const [inquiryStatus, setInquiryStatus] = useState<"idle" | "success" | "error">("idle");
  
  const {
    register: registerInquiry,
    handleSubmit: handleInquirySubmit,
    reset: resetInquiry,
    formState: { errors: inquiryErrors }
  } = useForm<InquiryFormData>({ resolver: zodResolver(inquirySchema) });

  const onInquirySubmit = async (data: InquiryFormData) => {
    setIsInquirySubmitting(true);
    setInquiryStatus("idle");
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to submit inquiry.");
      setInquiryStatus("success");
      resetInquiry();
    } catch {
      setInquiryStatus("error");
    } finally {
      setIsInquirySubmitting(false);
    }
  };

  const handleWhatsApp = () => {
    const userIdentifier = leadName?.trim() || leadPhone?.trim() || "[Name/Number]";
    const text = `Hi Klarity Edge, my name is ${userIdentifier}. I am interested in starting a SIP. Please guide me.`;
    window.open(`https://wa.me/919137393038?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
      
      {/* Left Column: Lead Signup & WhatsApp */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4 font-serif">
            Start Your <span className="text-secondary">Journey</span>
          </h1>
          <p className="text-lg text-gray-700">
            Leave your details and our team will help you start your systematic investment plan.
          </p>
          <p className="text-sm text-gray-600 mt-2">
            Want a step-by-step guided experience?{" "}
            <Link
              href="/start"
              className="font-semibold text-secondary hover:text-secondary-hover underline underline-offset-2"
            >
              Get Started with our 1-minute questionnaire
            </Link>
          </p>
        </div>

        <div className="glass-card p-8 border-t-4 border-secondary">
          {leadStatus === "success" ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-secondary/20 text-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="text-2xl font-bold text-primary mb-2">Welcome Aboard!</h2>
              <p className="text-gray-700">We will reach out to you shortly.</p>
              <button
                onClick={() => setLeadStatus("idle")}
                className="mt-6 px-6 py-2 rounded-full bg-primary text-white hover:bg-primary-light transition-colors"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleLeadSubmit(onLeadSubmit)} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-primary mb-1">Full Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-surface border border-gray-300 rounded-xl text-primary focus:outline-none focus:ring-2 focus:ring-secondary/50 transition-all placeholder:text-gray-400"
                  placeholder="e.g. John Doe"
                  {...registerLead("fullname")}
                />
                {leadErrors.fullname && <p className="mt-1 text-sm text-red-500">{leadErrors.fullname.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-primary mb-1">Phone Number</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  className="w-full px-4 py-3 bg-surface border border-gray-300 rounded-xl text-primary focus:outline-none focus:ring-2 focus:ring-secondary/50 transition-all placeholder:text-gray-400"
                  placeholder="9876543210"
                  {...registerLead("phone")}
                />
                {leadErrors.phone && <p className="mt-1 text-sm text-red-500">{leadErrors.phone.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-primary mb-1">Email ID</label>
                <input
                  type="email"
                  className="w-full px-4 py-3 bg-surface border border-gray-300 rounded-xl text-primary focus:outline-none focus:ring-2 focus:ring-secondary/50 transition-all placeholder:text-gray-400"
                  placeholder="john@example.com"
                  {...registerLead("email")}
                />
                {leadErrors.email && <p className="mt-1 text-sm text-red-500">{leadErrors.email.message}</p>}
              </div>

              {leadStatus === "error" && (
                <div className="p-3 rounded-lg bg-red-500/10 text-red-600 text-sm">{leadError}</div>
              )}

              <button
                type="submit"
                disabled={isSubmittingLead}
                className="w-full py-4 rounded-xl bg-primary hover:bg-primary-light text-white font-bold text-lg transition-all shadow-[0_0_15px_rgba(10,37,64,0.3)] hover:shadow-[0_0_25px_rgba(10,37,64,0.5)] flex items-center justify-center disabled:opacity-70"
              >
                {isSubmittingLead ? <Loader2 className="mr-2 animate-spin" size={20} /> : "Submit Request"}
              </button>
            </form>
          )}
        </div>

        {/* WhatsApp Direct Connect */}
        <div 
          onClick={handleWhatsApp}
          className="glass-card p-6 border border-[#25D366]/30 bg-gradient-to-r from-[#25D366]/5 to-transparent cursor-pointer hover:bg-[#25D366]/10 transition-colors flex items-center justify-between group"
        >
          <div>
            <h3 className="text-[#25D366] font-bold text-lg flex items-center gap-2">
              <MessageCircle size={24} className="group-hover:scale-110 transition-transform" />
              Connect directly via WhatsApp
            </h3>
            <p className="text-gray-600 text-sm mt-1">Get instant answers from our advisory team.</p>
          </div>
          <ArrowRight className="text-[#25D366] group-hover:translate-x-1 transition-transform" />
        </div>
      </motion.div>

      {/* Right Column: Inquiry */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-card p-8 flex flex-col"
      >
        <h2 className="text-2xl font-bold text-primary mb-6">Have a specific query?</h2>
        
        {/* Inquiry Content */}
        <div className="flex-1 flex flex-col mt-4">
          <div className="flex-1">
            {inquiryStatus === "success" ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <CheckCircle2 size={48} className="text-secondary mb-4" />
                <h3 className="text-xl font-bold text-primary mb-2">Inquiry Sent</h3>
                <p className="text-gray-600 mb-6">We will review your message and get back to you.</p>
                <button onClick={() => setInquiryStatus("idle")} className="text-secondary font-bold hover:underline">Send another</button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit(onInquirySubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-primary mb-1">Email ID</label>
                  <input
                    type="email"
                    className="w-full px-4 py-2 bg-surface border border-gray-300 rounded-lg text-primary focus:outline-none focus:ring-2 focus:ring-secondary/50 transition-all"
                    placeholder="Your email"
                    {...registerInquiry("email")}
                  />
                  {inquiryErrors.email && <p className="mt-1 text-sm text-red-500">{inquiryErrors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-primary mb-1">Message</label>
                  <textarea
                    rows={4}
                    className="w-full px-4 py-2 bg-surface border border-gray-300 rounded-lg text-primary focus:outline-none focus:ring-2 focus:ring-secondary/50 transition-all resize-none"
                    placeholder="How can we help you?"
                    {...registerInquiry("message")}
                  />
                  {inquiryErrors.message && <p className="mt-1 text-sm text-red-500">{inquiryErrors.message.message}</p>}
                </div>
                <button
                  type="submit"
                  disabled={isInquirySubmitting}
                  className="w-full py-3 rounded-lg bg-secondary hover:bg-secondary-hover text-white font-bold transition-all flex items-center justify-center disabled:opacity-70"
                >
                  {isInquirySubmitting ? <Loader2 className="mr-2 animate-spin" size={18} /> : <><Send size={18} className="mr-2"/> Send Inquiry</>}
                </button>
              </form>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
