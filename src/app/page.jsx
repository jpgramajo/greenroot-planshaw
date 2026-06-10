"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  User,
  Lock,
  CheckCircle,
  HelpCircle,
  Eye,
  EyeOff,
  Trees,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";

const IMAGE_PRESETS = {
  preset1:
    "https://images.unsplash.com/photo-1558904541-efa8c1a68f6f?q=80&w=2000", // Luxurious estate garden
  preset2:
    "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=2000", // Rich tropical garden with palm trees
  preset3:
    "https://images.unsplash.com/photo-1590073844006-33379778ae09?q=80&w=2000", // Modern architectural garden
};

export default function Home() {
  const router = useRouter();
  const { landingConfig, login, isAuthenticated } = useApp();
  // Mounted state to secure SSR hydration and Framer Motion entries
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Auth Form State
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");

  // Public Solicitation Form State
  const [reqName, setReqName] = useState("");
  const [reqEmail, setReqEmail] = useState("");
  const [reqPhone, setReqPhone] = useState("");
  const [reqAddress, setReqAddress] = useState("");
  const [reqService, setReqService] = useState("Artisan Lawn Scapery & Care");
  const [reqNotes, setReqNotes] = useState("");
  const [reqSuccess, setReqSuccess] = useState(false);
  const [reqError, setReqError] = useState("");
  const [reqServiceOpen, setReqServiceOpen] = useState(false);
  const [reqSubmitting, setReqSubmitting] = useState(false);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setReqError("");
    setReqSuccess(false);
    setReqSubmitting(true);

    try {
      const response = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: reqName,
          email: reqEmail,
          phone: reqPhone,
          address: reqAddress,
          serviceType: reqService,
          notes: reqNotes,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setReqSuccess(true);
        setReqName("");
        setReqEmail("");
        setReqPhone("");
        setReqAddress("");
        setReqNotes("");
      } else {
        setReqError(result.error || "Failed to submit request.");
      }
    } catch (err) {
      setReqError("An unexpected error occurred.");
    } finally {
      setReqSubmitting(false);
    }
  };

  // Handle Login submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setIsSubmitting(true);
    try {
      const success = await login(email, password);
      if (success) {
        router.push("/dashboard");
      } else {
        setAuthError("Invalid credentials. Try our preloaded quick logins.");
      }
    } catch (err) {
      setAuthError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper to auto-fill and login immediately
  const handleQuickLogin = async (role) => {
    setAuthError("");
    setIsSubmitting(true);
    const targetEmail =
      role === "admin" ? "admin@greendesk.com" : "crew@greendesk.com";
    const targetPassword = role === "admin" ? "admin123" : "crew123";
    setEmail(targetEmail);
    setPassword(targetPassword);

    try {
      const success = await login(targetEmail, targetPassword);
      if (success) {
        router.push("/dashboard");
      } else {
        setAuthError("Invalid credentials. Try our preloaded quick logins.");
      }
    } catch (err) {
      setAuthError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentHeroImg =
    IMAGE_PRESETS[landingConfig.imagePreset] ||
    landingConfig.imagePreset ||
    IMAGE_PRESETS.preset1;

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden flex flex-col justify-between font-sans">
      {/* 1. High-End Navbar Header */}
      <header className="fixed w-full top-0 z-40 bg-background/70 backdrop-blur-md border-b border-card-border/40 py-5 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <Trees className="w-5.5 h-5.5 text-emerald-base" />
          </div>
          <div>
            <span className="font-serif font-extrabold text-lg md:text-xl tracking-tight text-foreground block leading-tight">
              {landingConfig.companyName}
            </span>
            <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest block -mt-0.5">
              Coastal Landscape Artisans
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={`tel:${landingConfig.phone}`}
            className="hidden lg:flex items-center gap-2 text-xs font-bold text-foreground/70 hover:text-emerald-base transition-colors"
          >
            <Phone className="w-4 h-4 text-emerald-base" />
            <span>{landingConfig.phone}</span>
          </a>

          <button
            onClick={() => {
              if (isAuthenticated) {
                router.push("/dashboard");
              } else {
                setShowLogin(true);
              }
            }}
            className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base shadow-[0_4px_20px_rgba(12,46,26,0.15)] hover:shadow-[0_4px_20px_rgba(16,185,129,0.25)] transition-all duration-300 border border-emerald-700/30 flex items-center gap-2 group cursor-pointer"
          >
            <span>Workspace Login</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative min-h-[92vh] flex items-center pt-24 pb-16 px-6 md:px-12 lg:px-24">
        {/* Background Image Panel */}
        <div className="absolute right-0 top-0 w-full lg:w-1/2 h-full z-0 opacity-15 lg:opacity-100 overflow-hidden select-none">
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent lg:to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background z-10" />
          <motion.img
            initial={mounted ? { scale: 1.15, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.4 }}
            src={currentHeroImg}
            alt="Luxury Landscape Asset"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content Box */}
        <div className="w-full lg:w-1/2 relative z-10 flex flex-col justify-center space-y-8 pr-0 lg:pr-8">
          <motion.div
            initial={mounted ? { opacity: 0, y: 30 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-full text-[10px] font-extrabold uppercase tracking-widest">
              <Sparkles className="w-3 h-3 pulse-dot bg-emerald-base" />
              <span>Palm Beach Elite Landscapes</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-extrabold text-foreground tracking-tight leading-[1.08] max-w-lg">
              {landingConfig.heroTitle}
            </h1>
            <p className="text-sm md:text-base text-foreground/60 leading-relaxed max-w-md font-medium">
              {landingConfig.heroSubtitle}
            </p>
          </motion.div>

          <motion.div
            initial={mounted ? { opacity: 0, y: 20 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-wrap gap-4 items-center"
          >
            <a
              href="#request-consultation"
              className="px-7 py-4 rounded-2xl text-sm font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-lg shadow-emerald-950/10 flex items-center gap-3 group transition-all duration-300 cursor-pointer"
            >
              <span>Request Consultation</span>
              <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 3. Services Grid Section */}
      <section
        id="services"
        className="py-24 px-6 md:px-12 lg:px-24 bg-foreground/[0.01] border-y border-card-border/60 relative"
      >
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center max-w-xl mx-auto space-y-4">
            <span className="text-[10px] font-bold text-emerald-base uppercase tracking-widest">
              Our Specialties
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold tracking-tight text-foreground">
              Tailored Luxury Estate Care
            </h2>
            <p className="text-xs text-foreground/50 font-medium">
              We approach every landscape as a fine canvas, delivering precision
              pruning, biological soil optimization, and structural symmetry.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {landingConfig.services.map((svc, idx) => (
              <motion.div
                initial={mounted ? { opacity: 0, y: 25 } : false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                key={svc.id}
                className="glass-panel p-8 rounded-3xl glass-panel-hover flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="text-base font-extrabold text-foreground tracking-tight">
                      {svc.title}
                    </h3>
                    <span className="shrink-0 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-full text-[10px] font-bold">
                      {svc.price}
                    </span>
                  </div>
                  <p className="text-xs text-foreground/60 leading-relaxed font-medium">
                    {svc.description}
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-1.5 text-[10px] text-emerald-base font-extrabold uppercase tracking-widest">
                  <CheckCircle className="w-4 h-4" />
                  <span>White-Glove Standards Included</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3.5 Solicitation Consultation Form Section */}
      <section
        id="request-consultation"
        className="py-24 px-6 md:px-12 lg:px-24 bg-card-bg relative overflow-hidden"
      >
        {/* Decorative elements */}
        <div className="absolute left-[-10%] top-[-10%] w-[40%] h-[60%] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-3xl mx-auto glass-panel p-8 md:p-12 rounded-[32px] border border-card-border/80 shadow-2xl relative z-10 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              {landingConfig.formBadge}
            </span>
            <h2 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-2.5">
              {landingConfig.formTitle}
            </h2>
            <p className="text-xs text-foreground/50 leading-relaxed font-semibold">
              {landingConfig.formDescription}
            </p>
          </div>

          <form onSubmit={handleRequestSubmit} className="space-y-6">
            {reqSuccess && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-xl text-xs font-bold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 shrink-0" />
                <span>
                  Consultation request submitted successfully! Our curators will
                  reach out shortly.
                </span>
              </div>
            )}

            {reqError && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>{reqError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Your Full Name
                </label>
                <input
                  required
                  type="text"
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  placeholder="e.g. Marcus Sterling"
                  className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all placeholder:text-foreground/35"
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={reqEmail}
                  onChange={(e) => setReqEmail(e.target.value)}
                  placeholder="e.g. marcus@sterlingestates.com"
                  className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all placeholder:text-foreground/35"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Phone */}
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Phone Number
                </label>
                <input
                  required
                  type="text"
                  value={reqPhone}
                  onChange={(e) => setReqPhone(e.target.value)}
                  placeholder="e.g. +1 (561) 555-4921"
                  className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all placeholder:text-foreground/35"
                />
              </div>

              {/* Service Type Selection — Custom Dropdown */}
              <div className="space-y-1.5 relative">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Select Service
                </label>

                {/* Trigger button */}
                <button
                  type="button"
                  onClick={() => setReqServiceOpen((o) => !o)}
                  className={`w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border ${
                    reqServiceOpen
                      ? "border-emerald-base"
                      : "border-card-border"
                  } outline-none transition-all cursor-pointer flex items-center justify-between gap-2 text-left`}
                >
                  <span
                    className={
                      reqService ? "text-foreground" : "text-foreground/35"
                    }
                  >
                    {reqService || "Choose a service…"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-foreground/40 shrink-0 transition-transform duration-200 ${
                      reqServiceOpen ? "rotate-180 text-emerald-base" : ""
                    }`}
                  />
                </button>

                {/* Dropdown panel */}
                <AnimatePresence>
                  {reqServiceOpen && (
                    <>
                      {/* Click-outside overlay */}
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setReqServiceOpen(false)}
                      />

                      <motion.ul
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-[calc(100%+6px)] left-0 w-full z-20 bg-background border border-card-border/80 rounded-2xl shadow-2xl overflow-hidden"
                      >
                        {[
                          ...landingConfig.services.map((svc) => svc.title),
                          "Other Premium Request",
                        ].map((title) => (
                          <li key={title}>
                            <button
                              type="button"
                              onClick={() => {
                                setReqService(title);
                                setReqServiceOpen(false);
                              }}
                              className={`w-full text-left px-4 py-3 text-xs font-semibold transition-all flex items-center justify-between gap-2 group ${
                                reqService === title
                                  ? "bg-emerald-500/10 text-emerald-base"
                                  : "text-foreground/70 hover:bg-foreground/[0.04] hover:text-foreground"
                              }`}
                            >
                              <span>{title}</span>
                              {reqService === title && (
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-base shrink-0" />
                              )}
                            </button>
                          </li>
                        ))}
                      </motion.ul>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Property Parcel Address
              </label>
              <input
                required
                type="text"
                value={reqAddress}
                onChange={(e) => setReqAddress(e.target.value)}
                placeholder="e.g. 250 Royal Palm Way, Palm Beach, FL 33480"
                className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all placeholder:text-foreground/35"
              />
            </div>

            {/* Description/Notes */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Brief Property Description & Request Details
              </label>
              <textarea
                value={reqNotes}
                onChange={(e) => setReqNotes(e.target.value)}
                placeholder="Describe details e.g. waterfront garden area, mature oaks needing care, Bermuda grass moisture levels..."
                rows={4}
                className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all resize-none leading-relaxed placeholder:text-foreground/35"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={reqSubmitting}
              className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-lg shadow-emerald-950/10 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              {reqSubmitting ? (
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <>
                  <span>Submit Consultation Request</span>
                </>
              )}
            </button>
          </form>
        </div>
      </section>

      {/* 5. Footer & Contact Details */}
      <footer className="bg-foreground/[0.02] border-t border-card-border/60 py-16 px-6 md:px-12 lg:px-24 text-foreground/60 text-xs">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Trees className="w-5 h-5 text-emerald-base" />
              <h3 className="font-serif font-extrabold text-foreground text-sm tracking-tight">
                {landingConfig.companyName}
              </h3>
            </div>
            <p className="text-[11px] font-medium leading-relaxed">
              {landingConfig.footerAbout}
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-foreground text-xs uppercase tracking-wider">
              {landingConfig.footerContactHeading}
            </h4>
            <ul className="space-y-3 font-medium">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-base shrink-0" />
                <span>{landingConfig.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-base shrink-0" />
                <span>{landingConfig.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-base shrink-0" />
                <span>{landingConfig.address}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-foreground text-xs uppercase tracking-wider">
              {landingConfig.footerPortalHeading}
            </h4>
            <p className="text-[11px] leading-relaxed mb-2 font-medium">
              {landingConfig.footerPortalDescription}
            </p>
            <button
              onClick={() => {
                if (isAuthenticated) {
                  router.push("/dashboard");
                } else {
                  setShowLogin(true);
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-forest/10 hover:bg-forest/20 text-emerald-base text-[11px] font-bold border border-emerald-500/20 hover:border-emerald-500/30 flex items-center gap-2 transition-all cursor-pointer"
            >
              <span>Workspace Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto border-t border-card-border/40 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-foreground/30">
          <p>
            © {new Date().getFullYear()} {landingConfig.companyName}. All Rights
            Reserved.
          </p>
          <p>GreenDesk Luxury CRM Platform</p>
        </div>
      </footer>

      {/* 6. Premium Glassmorphic Sliding Drawer (Auth Portal) */}
      {/* 6. Premium Glassmorphic Sliding Drawer (Auth Portal) */}
      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${showLogin ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      >
        {/* Backdrop Fade */}
        <div
          onClick={() => setShowLogin(false)}
          className="absolute inset-0 bg-forest/40 backdrop-blur-sm cursor-pointer"
        />

        {/* Sliding Panel */}
        <div
          className={`absolute right-0 top-0 h-full w-full sm:w-[480px] bg-background border-l border-card-border/70 shadow-2xl overflow-y-auto flex flex-col justify-between transition-transform duration-300 ease-out transform ${
            showLogin ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="p-8 md:p-12 space-y-10">
            {/* Header of Login Tray */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5.5 h-5.5 text-emerald-base" />
                <h3 className="font-serif font-extrabold text-lg text-foreground tracking-tight">
                  Workspace Access
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLogin(false)}
                className="p-1.5 rounded-lg text-foreground/45 hover:text-foreground hover:bg-foreground/5 border border-transparent hover:border-card-border transition-all cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Introductory Copy */}
            <div className="space-y-2">
              <p className="text-xs text-foreground/60 leading-relaxed font-semibold">
                Authorize your access key to enter the Vance Landscape CRM
                console. Toggle schedulers, double-entry financial ledgers, and
                clients.
              </p>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {authError && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] text-foreground/50 font-bold uppercase tracking-widest">
                  Employee Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. director@greendesk.com"
                    className="w-full pl-10 pr-4 py-3.5 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background/80 outline-none transition-all placeholder:text-foreground/35"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-foreground/50 font-bold uppercase tracking-widest">
                  Password Code
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-12 py-3.5 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background/80 outline-none transition-all placeholder:text-foreground/35"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/35 hover:text-foreground transition-colors p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/10 cursor-pointer disabled:opacity-50 transition-all duration-300 mt-2"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <>
                    <span>Validate and Enter</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Demo Quick login tools */}
            <div className="p-5 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-emerald-base font-extrabold text-[10px] uppercase tracking-widest">
                <HelpCircle className="w-4 h-4" />
                <span>Quick Seed Credentials</span>
              </div>
              <p className="text-[10px] text-foreground/50 font-semibold leading-relaxed">
                Click an employee key below to automatically prefill and test
                the system access and role limits.
              </p>

              <div className="grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => handleQuickLogin("admin")}
                  className="py-2.5 px-3 rounded-xl border border-emerald-500/15 hover:border-emerald-base bg-emerald-500/5 hover:bg-emerald-500/10 text-[10px] font-extrabold text-emerald-base transition-all cursor-pointer"
                >
                  Jared (Admin)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin("crew")}
                  className="py-2.5 px-3 rounded-xl border border-emerald-500/15 hover:border-emerald-base bg-emerald-500/5 hover:bg-emerald-500/10 text-[10px] font-extrabold text-emerald-base transition-all cursor-pointer"
                >
                  Carlos (Crew)
                </button>
              </div>
            </div>
          </div>

          {/* Bottom tag inside login drawer */}
          <div className="p-6 border-t border-card-border text-center text-[9px] text-foreground/35 font-bold uppercase tracking-wider">
            Authorized Personnel Access Key Required
          </div>
        </div>
      </div>
    </div>
  );
}
