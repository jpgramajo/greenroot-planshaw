"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Save,
  ExternalLink,
  Eye,
  ShieldAlert,
  LayoutDashboard,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
  Info,
  Upload,
} from "lucide-react";
import Link from "next/link";

const IMAGE_PRESETS = {
  preset1: {
    label: "Luxurious Estate Garden",
    url: "https://images.unsplash.com/photo-1558904541-efa8c1a68f6f?q=80&w=1000",
  },
  preset2: {
    label: "Rich Tropical Oasis",
    url: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=1000",
  },
  preset3: {
    label: "Modern Architectural Grass",
    url: "https://images.unsplash.com/photo-1590073844006-33379778ae09?q=80&w=1000",
  },
};

export default function LandingCustomizerPage() {
  const { currentUser, landingConfig, updateLandingConfig } = useApp();
  // Customizer Local States
  const [companyName, setCompanyName] = useState(landingConfig.companyName);
  const [heroTitle, setHeroTitle] = useState(landingConfig.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(landingConfig.heroSubtitle);
  const [phone, setPhone] = useState(landingConfig.phone);
  const [email, setEmail] = useState(landingConfig.email);
  const [address, setAddress] = useState(landingConfig.address);
  const [imagePreset, setImagePreset] = useState(landingConfig.imagePreset);

  // Services modifiers — names only (prices removed from public UI)
  const [service1Title, setService1Title] = useState(
    landingConfig.services[0]?.title || "",
  );
  const [service2Title, setService2Title] = useState(
    landingConfig.services[1]?.title || "",
  );
  const [service3Title, setService3Title] = useState(
    landingConfig.services[2]?.title || "",
  );
  const [service4Title, setService4Title] = useState(
    landingConfig.services[3]?.title || "",
  );

  // Footer texts
  const [footerAbout, setFooterAbout] = useState(
    landingConfig.footerAbout ||
      "Serving estate clients across the Palm Beaches with custom architectural landscapes, botanical integrity, and meticulous care schedules.",
  );
  const [footerContactHeading, setFooterContactHeading] = useState(
    landingConfig.footerContactHeading || "Contact Curators",
  );
  const [footerPortalHeading, setFooterPortalHeading] = useState(
    landingConfig.footerPortalHeading || "Workspace Portals",
  );
  const [footerPortalDescription, setFooterPortalDescription] = useState(
    landingConfig.footerPortalDescription ||
      "Landscaping operators, project designers, and technicians can access task routers here.",
  );

  // Contact form header
  const [formBadge, setFormBadge] = useState(
    landingConfig.formBadge || "White-Glove Estate Scheduling",
  );
  const [formTitle, setFormTitle] = useState(
    landingConfig.formTitle || "Request Premium Consultation",
  );
  const [formDescription, setFormDescription] = useState(
    landingConfig.formDescription ||
      "Fill out the private briefing below. Our curators will review your property assets and schedule a dynamic landscape evaluation.",
  );

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Custom Image Upload states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();
      if (result.success && result.url) {
        setImagePreset(result.url);
      } else {
        setUploadError(result.error || "Failed to upload image.");
      }
    } catch (err) {
      setUploadError("An error occurred during upload.");
    } finally {
      setIsUploading(false);
    }
  };

  if (!currentUser) return null;

  // Role Protection Gate (Only Administrators)
  if (currentUser.role !== "admin") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-6 max-w-md mx-auto text-center">
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-3xl animate-bounce">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-serif font-extrabold text-foreground tracking-tight">
            Web Editor Restricted
          </h2>
          <p className="text-xs text-foreground/50 leading-relaxed font-semibold">
            Your authorization credential key (Field Lead) does not possess
            permission scopes to modify the public-facing corporate website.
            Please contact Director Jared Vance for web branding adjustments.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="px-5 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center gap-2 transition-all cursor-pointer"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    );
  }

  // Handle Save
  const handlePublishSubmit = (e) => {
    e.preventDefault();
    setSavedSuccess(false);

    // Reconstruct services list with updated titles (prices preserved from DB)
    const updatedServices = [
      { ...landingConfig.services[0], title: service1Title },
      { ...landingConfig.services[1], title: service2Title },
      { ...landingConfig.services[2], title: service3Title },
      { ...landingConfig.services[3], title: service4Title },
    ];

    updateLandingConfig({
      companyName,
      heroTitle,
      heroSubtitle,
      phone,
      email,
      address,
      imagePreset,
      footerAbout,
      footerContactHeading,
      footerPortalHeading,
      footerPortalDescription,
      formBadge,
      formTitle,
      formDescription,
      services: updatedServices,
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const currentPresetUrl =
    IMAGE_PRESETS[imagePreset]?.url || imagePreset || IMAGE_PRESETS.preset1.url;

  return (
    <div className="space-y-8 pb-10">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Brand Management
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-2.5">
            Website Live Customizer
          </h1>
          <p className="text-xs text-foreground/50 font-medium">
            Customize the public website copy, modify active service prices,
            choose design backgrounds, and publish instantly.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="px-4 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 self-start sm:self-center"
        >
          <span>View Public Website</span>
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>

      {/* 2. Main split-view: Forms vs Website Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Configurations Form Panel */}
        <form
          onSubmit={handlePublishSubmit}
          className="glass-panel p-6 rounded-3xl space-y-6"
        >
          <div className="flex items-center justify-between border-b border-card-border/60 pb-4">
            <h2 className="text-base font-extrabold text-foreground font-sans tracking-tight">
              Branding & Text Assets
            </h2>

            <AnimatePresence>
              {savedSuccess && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-base text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-1 shadow-sm"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Changes Published Live!</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-4">
            {/* Company name */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Company Brand Name
              </label>
              <input
                required
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>

            {/* Hero title */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Hero Banner Headline Text
              </label>
              <input
                required
                type="text"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>

            {/* Hero Subtitle */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Hero Sub-Headline Description Copy
              </label>
              <textarea
                required
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                rows={3}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all resize-none leading-relaxed"
              />
            </div>

            {/* Contact details row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Public Phone
                </label>
                <input
                  required
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Public Email
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Estate Office Physical Address
              </label>
              <input
                required
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>

            {/* Hero background image preset picker */}
            <div className="space-y-3.5 pt-2 border-t border-card-border/60">
              <label className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest block">
                Public Website Hero Banner Graphic
              </label>

              <div className="grid grid-cols-3 gap-3">
                {Object.entries(IMAGE_PRESETS).map(([key, val]) => {
                  const isSelected = imagePreset === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setImagePreset(key)}
                      type="button"
                      className={`relative aspect-[4/3] rounded-xl overflow-hidden border transition-all cursor-pointer ${
                        isSelected
                          ? "border-emerald-base ring-2 ring-emerald-500/25"
                          : "border-card-border opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={val.url}
                        className="w-full h-full object-cover"
                        alt={val.label}
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-2 text-center">
                        <span className="text-[8px] font-extrabold text-white uppercase tracking-wider leading-snug">
                          {val.label.split(" ").slice(0, 2).join(" ")}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Image Upload */}
              <div className="mt-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Or Upload Custom Estate Photo
                  </span>
                  {uploadError && (
                    <span className="text-[9px] text-rose-500 font-bold">
                      {uploadError}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {/* File Input styling */}
                  <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-card-border hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all cursor-pointer relative min-h-[48px]">
                    {isUploading ? (
                      <span className="w-4 h-4 rounded-full border-2 border-emerald-base/30 border-t-emerald-base animate-spin" />
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-emerald-base" />
                        <span className="text-[11px] font-bold text-foreground/70">
                          Choose Image File...
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={isUploading}
                    />
                  </label>

                  {/* Render Custom thumbnail if active */}
                  {imagePreset && !IMAGE_PRESETS[imagePreset] && (
                    <div className="w-16 h-12 rounded-xl overflow-hidden border border-emerald-base ring-2 ring-emerald-500/25 relative shrink-0">
                      <img
                        src={imagePreset}
                        className="w-full h-full object-cover"
                        alt="Custom upload"
                      />
                      <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center">
                        <span className="text-[8px] font-extrabold text-emerald-base uppercase tracking-wider bg-background px-1.5 py-0.5 rounded shadow-sm">
                          Custom
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Services editing — names only */}
            <div className="space-y-4 pt-4 border-t border-card-border/60">
              <label className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest block">
                Service Names
              </label>

              <div className="space-y-3">
                {[
                  {
                    titleVal: service1Title,
                    setTitle: setService1Title,
                    fallback: "Lawn Care",
                  },
                  {
                    titleVal: service2Title,
                    setTitle: setService2Title,
                    fallback: "Pruning",
                  },
                  {
                    titleVal: service3Title,
                    setTitle: setService3Title,
                    fallback: "Sod Install",
                  },
                  {
                    titleVal: service4Title,
                    setTitle: setService4Title,
                    fallback: "Lighting",
                  },
                ].map((svc, i) => (
                  <div key={i} className="space-y-1">
                    <label className="text-[9px] text-foreground/40 font-bold uppercase tracking-wider block">
                      Service {i + 1}
                    </label>
                    <input
                      type="text"
                      value={svc.titleVal}
                      onChange={(e) => svc.setTitle(e.target.value)}
                      placeholder={svc.fallback}
                      className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Contact form header texts */}
            <div className="space-y-4 pt-4 border-t border-card-border/60">
              <label className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest block">
                Contact Form Header
              </label>
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Badge Text
                </label>
                <input
                  type="text"
                  value={formBadge}
                  onChange={(e) => setFormBadge(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Form Title
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Description
                </label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* Footer texts */}
            <div className="space-y-4 pt-4 border-t border-card-border/60">
              <label className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest block">
                Footer Copy
              </label>
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  About Blurb
                </label>
                <textarea
                  value={footerAbout}
                  onChange={(e) => setFooterAbout(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all resize-none leading-relaxed"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                    Contact Heading
                  </label>
                  <input
                    type="text"
                    value={footerContactHeading}
                    onChange={(e) => setFooterContactHeading(e.target.value)}
                    className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                    Portal Heading
                  </label>
                  <input
                    type="text"
                    value={footerPortalHeading}
                    onChange={(e) => setFooterPortalHeading(e.target.value)}
                    className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                  Portal Description
                </label>
                <textarea
                  value={footerPortalDescription}
                  onChange={(e) => setFooterPortalDescription(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* Save trigger */}
            <button
              type="submit"
              className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer pt-3 border-t"
            >
              <Save className="w-4.5 h-4.5" />
              <span>Publish Live Website Changes</span>
            </button>
          </div>
        </form>

        {/* Website Split Screen Live Mock Previewer — sticky */}
        <div className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <div className="glass-panel p-6 rounded-3xl space-y-5 flex flex-col">
            <div>
              <h3 className="text-base font-extrabold text-foreground font-sans tracking-tight flex items-center gap-2">
                <Eye className="w-5 h-5 text-emerald-base" />
                <span>Live Website Hero Preview</span>
              </h3>
              <p className="text-[10px] text-foreground/40 font-semibold mt-1">
                Visualizing how clients see the published landing page hero
                banner
              </p>
            </div>

            {/* Browser chrome mockup */}
            <div className="w-full bg-background border border-card-border/80 rounded-2xl overflow-hidden shadow-lg">
              {/* Browser top bar */}
              <div className="flex items-center gap-2 px-4 py-2.5 border-b border-card-border/60 bg-foreground/[0.015]">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-400/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
                </div>
                <div className="flex-1 mx-3 px-3 py-1 bg-foreground/[0.04] rounded-lg flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500/60 shrink-0" />
                  <span className="text-[9px] font-mono text-foreground/40 truncate">
                    yoursite.com
                  </span>
                </div>
              </div>

              {/* Page content mockup */}
              <div
                className="relative flex flex-col"
                style={{ minHeight: "220px" }}
              >
                {/* Hero section */}
                <div className="relative flex items-start p-5 gap-4 min-h-[160px]">
                  {/* BG image */}
                  <div className="absolute right-0 top-0 w-1/2 h-full z-0 select-none overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-background via-background/50 to-transparent z-10" />
                    <img
                      src={currentPresetUrl}
                      className="w-full h-full object-cover"
                      alt="Banner mock preview"
                    />
                  </div>

                  {/* Navbar */}
                  <div className="absolute top-0 left-0 right-0 flex justify-between items-center px-5 pt-4 pb-3 z-20">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-emerald-base" />
                      <span className="font-serif font-extrabold text-[9px] text-foreground truncate max-w-[100px]">
                        {companyName}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-forest text-white text-[7px] font-extrabold uppercase">
                      Login
                    </span>
                  </div>

                  {/* Hero copy */}
                  <div className="relative z-10 space-y-2 pt-10 w-1/2">
                    <span className="text-[7px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      Elite Landscapes
                    </span>
                    <h4 className="text-xs font-serif font-extrabold text-foreground tracking-tight leading-tight line-clamp-2">
                      {heroTitle}
                    </h4>
                    <p className="text-[8px] text-foreground/55 leading-normal line-clamp-3 font-medium">
                      {heroSubtitle}
                    </p>
                    <div className="pt-1">
                      <span className="px-2.5 py-1 rounded-lg bg-forest text-white text-[7px] font-extrabold">
                        Request Consultation →
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer bar */}
                <div className="flex justify-between items-center px-5 py-3 border-t border-card-border/30 bg-foreground/[0.01] text-[7px] text-foreground/40">
                  <div className="flex items-center gap-1">
                    <Phone className="w-2 h-2 text-emerald-base" />
                    <span>{phone}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Mail className="w-2 h-2 text-emerald-base" />
                    <span>{email}</span>
                  </div>
                  <div className="flex items-center gap-1 max-w-[120px] truncate">
                    <MapPin className="w-2 h-2 text-emerald-base" />
                    <span>{address.split(",")[0]}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Help tip */}
            <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl text-[9.5px] font-semibold leading-relaxed text-foreground/50 flex items-start gap-2">
              <Info className="w-4 h-4 text-emerald-base shrink-0 mt-0.5" />
              <span>
                <strong>Aesthetic tip:</strong> Pairing a descriptive, evocative
                display headline like{" "}
                <em>"Sculpting Elite Outdoor Masterpieces"</em> with
                high-quality photographic assets creates an unforgettable
                organic luxury impression on your residential client prospects.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
