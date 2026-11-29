"use client";

import { useState, useRef, useEffect, type KeyboardEvent, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Edit2,
  ShieldCheck,
  TrendingUp,
  PieChart,
  Landmark,
  Briefcase,
  Umbrella,
  Clock,
} from "lucide-react";
import {
  INTENT_OPTIONS,
  type IntentOption,
  fullNameSchema,
  emailSchema,
  phoneSchema,
  intentSchema,
  messageSchema,
  consentSchema,
  normalizeIndianPhone,
  questionnaireSchema,
} from "@/lib/questionnaire";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 6;

const INTENT_META: Record<
  IntentOption,
  { subtitle: string; icon: typeof TrendingUp }
> = {
  "Review my existing Investments": {
    subtitle: "Get a structured review of your current portfolio",
    icon: PieChart,
  },
  "Start a SIP": {
    subtitle: "Build long-term wealth with disciplined monthly investing",
    icon: TrendingUp,
  },
  "Invest Lump-sum": {
    subtitle: "Deploy surplus capital with goal-aligned allocation",
    icon: Landmark,
  },
  "Start SIF / AIF / PMS": {
    subtitle: "Explore specialized investment strategies for advanced goals",
    icon: Briefcase,
  },
  "Start Life / Term Insurance": {
    subtitle: "Protect your family's financial future with pure term cover",
    icon: Umbrella,
  },
  "Nothing as of now": {
    subtitle: "Just exploring Klarity Edge LLP for future planning",
    icon: Clock,
  },
};

export default function QuestionnaireFlow() {
  const searchParams = useSearchParams();
  const utmSource = searchParams.get("utm_source")?.trim() || "";
  const source = utmSource ? utmSource : "questionnaire";
  const utmParams: Record<string, string> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
    const val = searchParams.get(key)?.trim();
    if (val) utmParams[key] = val;
  }

  const [step, setStep] = useState<number>(1);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [intent, setIntent] = useState<IntentOption | "">("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [fieldError, setFieldError] = useState<string>("");
  const [submitError, setSubmitError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setFieldError("");
    setSubmitError("");
    const timer = setTimeout(() => {
      if (step === 1) nameInputRef.current?.focus();
      else if (step === 2) emailInputRef.current?.focus();
      else if (step === 3) phoneInputRef.current?.focus();
      else if (step === 5) messageInputRef.current?.focus();
    }, 180);
    return () => clearTimeout(timer);
  }, [step]);

  const validateCurrentStep = (): boolean => {
    if (step === 1) {
      const res = fullNameSchema.safeParse(name);
      if (!res.success) {
        setFieldError(res.error.issues[0]?.message || "Please enter your full name.");
        return false;
      }
      setName(res.data);
    } else if (step === 2) {
      const res = emailSchema.safeParse(email);
      if (!res.success) {
        setFieldError(res.error.issues[0]?.message || "Please enter a valid email.");
        return false;
      }
      setEmail(res.data);
    } else if (step === 3) {
      const res = phoneSchema.safeParse(phone);
      if (!res.success) {
        setFieldError(res.error.issues[0]?.message || "Please enter a valid 10-digit mobile number.");
        return false;
      }
      setPhone(res.data);
    } else if (step === 4) {
      const res = intentSchema.safeParse(intent);
      if (!res.success) {
        setFieldError(res.error.issues[0]?.message || "Please select an option.");
        return false;
      }
    } else if (step === 5) {
      const res = messageSchema.safeParse(message);
      if (!res.success) {
        setFieldError(res.error.issues[0]?.message || "Message is too long.");
        return false;
      }
      setMessage(res.data);
    }
    setFieldError("");
    return true;
  };

  const goNext = () => {
    if (!validateCurrentStep()) return;
    setDirection(1);
    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
  };

  const goBack = () => {
    setFieldError("");
    setSubmitError("");
    setDirection(-1);
    setStep((prev) => Math.max(1, prev - 1));
  };

  const jumpToStep = (targetStep: number) => {
    setFieldError("");
    setSubmitError("");
    setDirection(targetStep < step ? -1 : 1);
    setStep(targetStep);
  };

  const handleKeyDownNext = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      goNext();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError("");
    setSubmitError("");

    const consentRes = consentSchema.safeParse(consent);
    if (!consentRes.success) {
      setFieldError(
        consentRes.error.issues[0]?.message ||
          "Please agree to be contacted by Klarity Edge LLP."
      );
      return;
    }

    const parsed = questionnaireSchema.safeParse({
      name,
      email,
      phone,
      intent,
      message,
      consent,
      source,
      utm: utmParams,
      website,
    });

    if (!parsed.success) {
      setSubmitError(
        parsed.error.issues[0]?.message || "Please review your answers and try again."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/leads/questionnaire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone,
          intent: parsed.data.intent,
          message: parsed.data.message,
          consent: parsed.data.consent,
          source: parsed.data.source,
          utm: parsed.data.utm,
          website,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(
          typeof data?.error === "string"
            ? data.error
            : "Something went wrong while submitting. Please try again."
        );
        return;
      }

      setSubmittedName(parsed.data.name);
    } catch {
      setSubmitError(
        "Network error. Please check your internet connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const progressPercentage = Math.round((step / TOTAL_STEPS) * 100);
  const displayPhone = normalizeIndianPhone(phone);

  if (submittedName !== null) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="glass-card p-8 md:p-10 text-center border-t-4 border-secondary"
        role="status"
        aria-live="polite"
      >
        <div className="w-16 h-16 bg-secondary/15 text-secondary rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={36} aria-hidden="true" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-primary font-serif mb-3">
          Thank you, {submittedName}! Our team will contact you shortly.
        </h2>
        <p className="text-gray-600 text-sm md:text-base max-w-md mx-auto mb-6 leading-relaxed">
          We have sent a confirmation email to{" "}
          <span className="font-semibold text-primary">{email}</span> regarding{" "}
          <span className="font-semibold text-primary">{intent}</span>.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-primary hover:bg-primary-light text-white font-semibold transition-all shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"
          >
            Back to Home
          </Link>
          <Link
            href="/calculators"
            className="w-full sm:w-auto px-6 py-3.5 rounded-full border border-primary/20 text-primary hover:bg-surface font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"
          >
            Explore Calculators
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="glass-card p-6 sm:p-8 md:p-10 border-t-4 border-secondary">
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-gray-600 mb-2">
          <span>
            Step {step} of {TOTAL_STEPS}
          </span>
          <span className="text-primary">{progressPercentage}% complete</span>
        </div>
        <div
          className="w-full h-2 bg-surface rounded-full overflow-hidden border border-gray-200/70"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-label={`Questionnaire progress: step ${step} of ${TOTAL_STEPS}`}
        >
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
            initial={false}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Step Content */}
      <form onSubmit={handleSubmit} noValidate>
        {/* Honeypot hidden field */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="q-website">Website</label>
          <input
            id="q-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -24 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="min-h-[230px] flex flex-col justify-between"
          >
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="q-name"
                    className="block text-xl sm:text-2xl font-bold text-primary font-serif mb-2"
                  >
                    What is your full name?
                  </label>
                  <p className="text-sm text-gray-600">
                    So we know how to address you when we reach out.
                  </p>
                </div>
                <div>
                  <input
                    ref={nameInputRef}
                    id="q-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldError) setFieldError("");
                    }}
                    onKeyDown={handleKeyDownNext}
                    placeholder="e.g. Aarav Sharma"
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby={fieldError ? "q-step-error" : undefined}
                    className="w-full px-4 py-3.5 text-base bg-surface border border-gray-300 rounded-xl text-primary focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="q-email"
                    className="block text-xl sm:text-2xl font-bold text-primary font-serif mb-2"
                  >
                    What is your email ID?
                  </label>
                  <p className="text-sm text-gray-600">
                    We&apos;ll send a confirmation and follow up with tailored next steps.
                  </p>
                </div>
                <div>
                  <input
                    ref={emailInputRef}
                    id="q-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldError) setFieldError("");
                    }}
                    onKeyDown={handleKeyDownNext}
                    placeholder="aarav@example.com"
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby={fieldError ? "q-step-error" : undefined}
                    className="w-full px-4 py-3.5 text-base bg-surface border border-gray-300 rounded-xl text-primary focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="q-phone"
                    className="block text-xl sm:text-2xl font-bold text-primary font-serif mb-2"
                  >
                    What is your mobile number?
                  </label>
                  <p id="q-phone-hint" className="text-sm text-gray-600">
                    Enter your 10-digit Indian mobile number (optional +91 accepted).
                  </p>
                </div>
                <div className="relative">
                  <span
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500 select-none"
                    aria-hidden="true"
                  >
                    +91
                  </span>
                  <input
                    ref={phoneInputRef}
                    id="q-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldError) setFieldError("");
                    }}
                    onKeyDown={handleKeyDownNext}
                    placeholder="9876543210"
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby={
                      fieldError ? "q-phone-hint q-step-error" : "q-phone-hint"
                    }
                    className="w-full pl-14 pr-4 py-3.5 text-base bg-surface border border-gray-300 rounded-xl text-primary focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <fieldset className="space-y-4">
                <legend className="block text-xl sm:text-2xl font-bold text-primary font-serif mb-1">
                  I want to...
                </legend>
                <p className="text-sm text-gray-600 mb-2">
                  Select the option that best matches what you&apos;re looking for.
                </p>
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  role="radiogroup"
                  aria-label="I want to"
                >
                  {INTENT_OPTIONS.map((option) => {
                    const selected = intent === option;
                    const Icon = INTENT_META[option].icon;
                    return (
                      <label
                        key={option}
                        className={cn(
                          "relative flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all",
                          "focus-within:ring-2 focus-within:ring-secondary focus-within:ring-offset-2",
                          selected
                            ? "border-secondary bg-secondary/10 shadow-sm"
                            : "border-gray-200 bg-surface/60 hover:border-primary/30 hover:bg-white"
                        )}
                      >
                        <input
                          type="radio"
                          name="intent"
                          value={option}
                          checked={selected}
                          onChange={() => {
                            setIntent(option);
                            setFieldError("");
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              setIntent(option);
                              setFieldError("");
                              setDirection(1);
                              setStep(5);
                            }
                          }}
                          className="sr-only"
                        />
                        <div
                          className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors",
                            selected
                              ? "bg-secondary text-white"
                              : "bg-primary/10 text-primary"
                          )}
                          aria-hidden="true"
                        >
                          <Icon size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="block text-sm font-bold text-primary leading-snug">
                            {option}
                          </span>
                          <span className="block text-xs text-gray-600 mt-0.5 leading-snug">
                            {INTENT_META[option].subtitle}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <label
                      htmlFor="q-message"
                      className="block text-xl sm:text-2xl font-bold text-primary font-serif mb-1"
                    >
                      Feedback / Queries
                    </label>
                    <p className="text-sm text-gray-600">
                      Share any specific questions, investment goals, or preferred call time.
                    </p>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-surface text-gray-600 border border-gray-200 shrink-0">
                    Optional
                  </span>
                </div>
                <div>
                  <textarea
                    ref={messageInputRef}
                    id="q-message"
                    name="message"
                    rows={4}
                    maxLength={1000}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (fieldError) setFieldError("");
                    }}
                    placeholder="e.g. Looking to invest ₹15,000/month for a 10-year goal, please call after 5 PM."
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby="q-message-count"
                    className="w-full px-4 py-3 text-base bg-surface border border-gray-300 rounded-xl text-primary focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all placeholder:text-gray-400 resize-y"
                  />
                  <div
                    id="q-message-count"
                    className="flex justify-end text-xs text-gray-500 mt-1"
                  >
                    {message.length} / 1000 characters
                  </div>
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-primary font-serif mb-1">
                    Review &amp; Submit
                  </h2>
                  <p className="text-sm text-gray-600">
                    Please verify your details before submitting.
                  </p>
                </div>

                <dl className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-surface/60 px-4">
                  {[
                    { label: "Full Name", value: name, editStep: 1 },
                    { label: "Email ID", value: email, editStep: 2 },
                    { label: "Mobile No", value: `+91 ${displayPhone}`, editStep: 3 },
                    { label: "I want to", value: intent, editStep: 4 },
                    {
                      label: "Feedback / Queries",
                      value: message.trim() || "None provided",
                      editStep: 5,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="py-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <dt className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                          {item.label}
                        </dt>
                        <dd className="text-sm font-medium text-primary mt-0.5 break-words">
                          {item.value}
                        </dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => jumpToStep(item.editStep)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-secondary-hover py-1 px-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary shrink-0"
                        aria-label={`Edit ${item.label}`}
                      >
                        <Edit2 size={13} aria-hidden="true" />
                        Edit
                      </button>
                    </div>
                  ))}
                </dl>

                <div className="pt-1">
                  <label
                    htmlFor="q-consent"
                    className="flex items-start gap-3 cursor-pointer p-3 rounded-xl border border-gray-200 bg-white/80 hover:border-secondary/60 transition-colors focus-within:ring-2 focus-within:ring-secondary"
                  >
                    <input
                      id="q-consent"
                      name="consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        if (fieldError) setFieldError("");
                      }}
                      aria-invalid={Boolean(fieldError)}
                      aria-describedby={fieldError ? "q-step-error" : undefined}
                      className="mt-0.5 h-4 w-4 rounded border-gray-300 text-secondary focus:ring-secondary accent-[#F2A900] shrink-0"
                    />
                    <span className="text-sm text-gray-700 leading-snug">
                      I agree to be contacted by Klarity Edge LLP regarding my request.
                    </span>
                  </label>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Validation & API Errors */}
        <div aria-live="polite" className="mt-4">
          {fieldError && (
            <p
              id="q-step-error"
              role="alert"
              className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
            >
              <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
              <span>{fieldError}</span>
            </p>
          )}
          {submitError && (
            <p
              role="alert"
              className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
            >
              <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </p>
          )}
        </div>

        {/* Navigation Controls */}
        <div className="mt-8 pt-5 border-t border-gray-200/80 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={goBack}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-gray-300 text-primary hover:bg-surface font-semibold text-sm sm:text-base transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-primary hover:bg-primary-light text-white font-semibold text-sm sm:text-base transition-all shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 ml-auto"
            >
              {step === 5 && !message.trim() ? "Skip / Next" : "Next"}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-secondary hover:bg-secondary-hover text-white font-bold text-sm sm:text-base transition-all shadow-[0_0_15px_rgba(242,169,0,0.4)] hover:shadow-[0_0_25px_rgba(242,169,0,0.6)] disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ml-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                <>
                  <ShieldCheck size={18} aria-hidden="true" />
                  Submit Request
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
