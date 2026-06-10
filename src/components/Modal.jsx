"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}) {
  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 overflow-x-hidden overflow-y-auto">
          {/* Backdrop Blur Fade In */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-forest/40 backdrop-blur-sm"
            transition={{ duration: 0.25 }}
          />

          {/* Modal Card Scale and Slide Up */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className={`w-full ${sizeClasses[size]} glass-panel bg-background rounded-3xl overflow-hidden relative shadow-2xl z-10 border border-card-border/80`}
          >
            {/* Gradient Top Line decorative */}
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-base to-gold-base" />

            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-card-border flex items-center justify-between">
              <h3 className="text-base font-extrabold text-foreground tracking-tight font-sans">
                {title}
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-foreground/45 hover:text-rose-500 hover:bg-rose-500/5 transition-all duration-300 border border-transparent hover:border-rose-500/10"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[75vh]">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
