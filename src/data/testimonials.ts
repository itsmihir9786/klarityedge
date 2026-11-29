export interface TestimonialItem {
  id: string;
  name: string;
  roleOrCity?: string;
  text: string;
  date?: string;
}

/**
 * ============================================================================
 * TODO: REPLACE SAMPLE TESTIMONIALS WITH VERIFIED CLIENT TESTIMONIALS
 * Add real client reviews here (name, optional roleOrCity, text, optional date).
 * Ensure testimonials do not promise or imply guaranteed investment returns.
 * ============================================================================
 */
export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "rajesh-kumar",
    name: "Rajesh Kumar",
    roleOrCity: "Software Engineer, Bangalore",
    text: "Klarity Edge helped me start my first SIP with just ₹500 per month. Their guidance on selecting the right funds was invaluable for my long-term wealth creation.",
    date: "",
  },
  {
    id: "priya-sharma",
    name: "Priya Sharma",
    roleOrCity: "Doctor, Mumbai",
    text: "As a busy professional, I needed someone I could trust with my investments. Klarity Edge's personalized approach and regular portfolio reviews have given me peace of mind.",
    date: "",
  },
  {
    id: "amit-patel",
    name: "Amit Patel",
    roleOrCity: "Business Owner, Pune",
    text: "The team at Klarity Edge explained everything in simple terms. They helped me diversify my portfolio across equity and debt funds based on my risk appetite.",
    date: "",
  },
  {
    id: "sneha-reddy",
    name: "Sneha Reddy",
    roleOrCity: "Teacher, Hyderabad",
    text: "I was hesitant about investing in mutual funds, but Klarity Edge made the process seamless. Their ongoing support and market insights have been exceptional.",
    date: "",
  },
];
