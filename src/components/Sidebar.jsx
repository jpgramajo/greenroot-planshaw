"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Calendar,
  Users,
  MapPin,
  FileText,
  DollarSign,
  Inbox,
  Globe,
  LogOut,
  Sparkles,
  UserCheck2,
  X,
  Settings,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();
  const { currentUser, logout, roles, changePassword } = useApp();

  // Password update form states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!currentUser) return null;

  const isAdmin = currentUser.role === "admin";

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
      roles: ["admin", "crew"],
    },
    {
      name: "Calendar",
      path: "/dashboard/calendar",
      icon: Calendar,
      roles: ["admin", "crew"],
    },
    {
      name: "Clients CRM",
      path: "/dashboard/contacts",
      icon: Users,
      roles: ["admin", "crew"],
    },
    {
      name: "Dispatch Map",
      path: "/dashboard/map",
      icon: MapPin,
      roles: ["admin", "crew"],
    },
    {
      name: "Team Notes",
      path: "/dashboard/notes",
      icon: FileText,
      roles: ["admin", "crew"],
    },
    {
      name: "Service Requests",
      path: "/dashboard/estimator",
      icon: Inbox,
      roles: ["admin"],
    },
    {
      name: "Ledger Finance",
      path: "/dashboard/accounting",
      icon: DollarSign,
      roles: ["admin"],
    },
    {
      name: "Web Editor",
      path: "/dashboard/landing-customizer",
      icon: Globe,
      roles: ["admin"],
    },
    {
      name: "Manage Team",
      path: "/dashboard/team",
      icon: UserCheck2,
      roles: ["admin"],
    },
  ];

  // Dynamically resolve custom permissions from D1 custom roles catalog
  const userRoleObj = roles.find((r) => r.id === currentUser.role);
  const filteredItems = menuItems.filter((item) => {
    if (userRoleObj) {
      return userRoleObj.permissions.includes(item.path);
    }
    // Fallback legacy filter
    return item.roles.includes(currentUser.role);
  });

  return (
    <>
      {/* Backdrop overlay on mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-forest/40 backdrop-blur-sm cursor-pointer lg:hidden"
        />
      )}

      <aside
        className={`bg-forest text-sidebar-text min-h-screen flex flex-col justify-between border-r border-emerald-900/40 relative overflow-hidden z-50 shadow-2xl transition-transform duration-300 ease-out fixed lg:static top-0 left-0 h-full lg:h-auto lg:w-72 lg:shrink-0 ${
          isOpen
            ? "translate-x-0 w-72"
            : "-translate-x-full lg:translate-x-0 w-0 lg:w-72"
        }`}
      >
        {/* Dynamic background highlights */}
        <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[50%] bg-emerald-800/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[80%] h-[30%] bg-emerald-500/5 rounded-full blur-[60px] pointer-events-none" />

        {/* Brand Header */}
        <div>
          <div className="p-8 pb-4 flex items-center justify-between gap-4">
            <Link
              href="/dashboard"
              onClick={onClose}
              className="flex items-center gap-3 group"
            >
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl group-hover:border-emerald-400/60 transition-all duration-300">
                <Sparkles className="w-6 h-6 text-emerald-base" />
              </div>
              <div>
                <h1 className="font-sans font-extrabold text-xl tracking-tight text-white flex items-center gap-1.5">
                  Green
                  <span className="text-emerald-base font-medium">Desk</span>
                </h1>
                <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mt-0.5">
                  Luxury Operations
                </p>
              </div>
            </Link>

            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-sidebar-text/60 hover:text-white hover:bg-emerald-800/30 border border-transparent lg:hidden transition-all ml-auto cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="px-4 py-6 space-y-1 relative">
            {filteredItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={onClose}
                  className="block relative"
                >
                  <div
                    className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 group z-10 relative ${
                      isActive
                        ? "text-white"
                        : "text-sidebar-text/75 hover:text-white hover:bg-emerald-800/20"
                    }`}
                  >
                    {/* Indicator backdrop using framer-motion */}
                    {isActive && (
                      <motion.div
                        layoutId="active-nav"
                        className="absolute inset-0 bg-emerald-base/20 border-l-4 border-emerald-base rounded-xl pointer-events-none z-[-1]"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}

                    <item.icon
                      className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${
                        isActive
                          ? "text-emerald-base"
                          : "text-sidebar-text/50 group-hover:text-emerald-base/80"
                      }`}
                    />

                    <span>{item.name}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Information and Log Out */}
        <div className="p-6 border-t border-emerald-950/60 bg-emerald-950/30 backdrop-blur-sm z-10 relative">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-emerald-900/60 border border-emerald-500/20 flex items-center justify-center relative overflow-hidden shadow-inner text-white font-bold text-lg shrink-0">
                {currentUser.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-base rounded-full border-2 border-forest pulse-dot" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white leading-snug truncate">
                  {currentUser.name}
                </h4>
                <div className="flex items-center gap-1 mt-0.5">
                  <UserCheck2 className="w-3 h-3 text-emerald-base shrink-0" />
                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider truncate">
                    {currentUser.role === "admin" ||
                    currentUser.role === "Director"
                      ? "Director"
                      : "Field Lead"}
                  </p>
                </div>
              </div>
            </div>

            {/* Change Password settings trigger */}
            <button
              onClick={() => {
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setErrorMsg("");
                setSuccessMsg("");
                setShowPasswordModal(true);
              }}
              className="p-2 rounded-lg text-sidebar-text/60 hover:text-white hover:bg-emerald-800/40 border border-transparent hover:border-emerald-700/30 transition-all cursor-pointer shrink-0"
              title="Account Settings"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl border border-emerald-900/40 hover:border-emerald-700/60 bg-emerald-900/20 hover:bg-emerald-900/40 text-xs font-bold text-sidebar-text/90 hover:text-white transition-all duration-300 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Exit Workspace</span>
          </button>
        </div>
      </aside>

      {/* Change Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPasswordModal(false)}
              className="fixed inset-0 bg-forest/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-background border border-card-border rounded-3xl w-full max-w-sm p-8 relative z-50 shadow-2xl space-y-6 overflow-hidden text-left"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-emerald-base animate-spin-slow" />
                  <h3 className="font-serif font-extrabold text-lg text-foreground tracking-tight">
                    Update Password
                  </h3>
                </div>
                <button
                  onClick={() => setShowPasswordModal(false)}
                  className="p-1 rounded-lg text-foreground/35 hover:text-foreground hover:bg-foreground/5 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/25 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 text-emerald-base rounded-xl text-xs font-bold flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setErrorMsg("");
                  setSuccessMsg("");
                  setIsSubmitting(true);

                  if (newPassword.length < 6) {
                    setErrorMsg(
                      "New password must be at least 6 characters long.",
                    );
                    setIsSubmitting(false);
                    return;
                  }

                  if (newPassword !== confirmPassword) {
                    setErrorMsg("Passwords do not match.");
                    setIsSubmitting(false);
                    return;
                  }

                  try {
                    await changePassword(currentPassword, newPassword);
                    setSuccessMsg("Password updated successfully!");
                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                    setTimeout(() => {
                      setShowPasswordModal(false);
                    }, 1200);
                  } catch (err) {
                    setErrorMsg(
                      err.message ||
                        "Failed to update password. Verify current password.",
                    );
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      required
                      type={showCurrentPass ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full px-4 py-3 pr-10 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                    />

                    <button
                      type="button"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/35 hover:text-foreground cursor-pointer"
                    >
                      {showCurrentPass ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      required
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full px-4 py-3 pr-10 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/35 hover:text-foreground cursor-pointer"
                    >
                      {showNewPass ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Confirm New Password
                  </label>
                  <input
                    required
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 mt-6"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <span>Update Password</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
