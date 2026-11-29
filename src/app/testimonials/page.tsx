"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Rajesh Kumar",
    title: "Software Engineer, Bangalore",
    quote: "Klarity Edge helped me start my first SIP with just ₹500 per month. Their guidance on selecting the right funds was invaluable for my long-term wealth creation.",
    rating: 5,
  },
  {
    name: "Priya Sharma",
    title: "Doctor, Mumbai",
    quote: "As a busy professional, I needed someone I could trust with my investments. Klarity Edge's personalized approach and regular portfolio reviews have given me peace of mind.",
    rating: 5,
  },
  {
    name: "Amit Patel",
    title: "Business Owner, Pune",
    quote: "The team at Klarity Edge explained everything in simple terms. They helped me diversify my portfolio across equity and debt funds based on my risk appetite.",
    rating: 5,
  },
  {
    name: "Sneha Reddy",
    title: "Teacher, Hyderabad",
    quote: "I was hesitant about investing in mutual funds, but Klarity Edge made the process seamless. Their ongoing support and market insights have been exceptional.",
    rating: 5,
  }
];

export default function TestimonialsPage() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-16"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4 font-serif">What Our <span className="text-secondary">Clients Say</span></h1>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          Trusted by investors across India to build wealth through systematic investment plans.
        </p>
      </motion.div>

      {/* Summary Stat Line */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="text-center mb-12"
      >
        <p className="text-3xl font-bold text-secondary mb-2">20+ Years Combined Founder Experience</p>
        <p className="text-gray-700">Trusted by investors across India</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {testimonials.map((testimonial, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ y: -6, scale: 1.01 }}
            className="glass-card p-8 relative transition-all duration-300 border-2 border-primary/10 hover:border-secondary/50 hover:shadow-[0_0_30px_rgba(242,169,0,0.15)]"
          >
            <Quote className="absolute top-6 right-6 text-primary/10" size={60} />
            
            <div className="flex mb-6">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  size={18} 
                  className={i < testimonial.rating ? "text-secondary fill-secondary" : "text-gray-400"} 
                />
              ))}
            </div>
            
            <p className="text-lg text-gray-700 mb-8 italic relative z-10">
              &ldquo;{testimonial.quote}&rdquo;
            </p>
            
            <div className="flex items-center">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm mr-4">
                {testimonial.name.charAt(0)}
              </div>
              <div>
                <h4 className="text-primary font-semibold">{testimonial.name}</h4>
                <p className="text-secondary text-sm">{testimonial.title}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
