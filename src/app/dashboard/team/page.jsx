"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserPlus,
  Trash2,
  Edit3,
  Shield,
  Mail,
  Sparkles,
  AlertTriangle,
  X,
  CheckCircle,
  Plus,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from "lucide-react";

const AVAILABLE_PATHS = [
  { path: "/dashboard", name: "Operations Dashboard" },
  { path: "/dashboard/calendar", name: "Jobs Calendar" },
  { path: "/dashboard/contacts", name: "Clients CRM" },
  { path: "/dashboard/map", name: "Dispatch Map" },
  { path: "/dashboard/notes", name: "Team Notes" },
  { path: "/dashboard/estimator", name: "Job Estimator (Admin)" },
  { path: "/dashboard/accounting", name: "Ledger Finance (Admin)" },
  { path: "/dashboard/landing-customizer", name: "Web Editor (Admin)" },
  { path: "/dashboard/team", name: "Manage Team & Roles (Admin)" },
];

export default function TeamManagement() {
  const router = useRouter();
  const {
    currentUser,
    users,
    addUser,
    updateUser,
    deleteUser,
    roles,
    addRole,
    deleteRole,
  } = useApp();
  // Security routing gate
  useEffect(() => {
    if (
      currentUser &&
      currentUser.role !== "admin" &&
      currentUser.role !== "Director"
    ) {
      router.push("/dashboard");
    }
  }, [currentUser, router]);

  // Dynamic Navigation state
  const [activeTab, setActiveTab] = useState("users");

  // Form & Modals state (Users)
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  // Form input fields (Users)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("crew");

  // Form & Modals state (Roles)
  const [showAddRoleModal, setShowAddRoleModal] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [rolePermissions, setRolePermissions] = useState([
    "/dashboard",
    "/dashboard/calendar",
    "/dashboard/contacts",
  ]);
  // UI indicators
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [visiblePasswords, setVisiblePasswords] = useState({});

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  if (!currentUser) return null;

  // Toggle password visibility for specific user card
  const togglePasswordVisibility = (userId) => {
    setVisiblePasswords((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  // Open Edit Modal
  const openEdit = (user) => {
    setSelectedUser(user);
    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setRole(user.role);
    setErrorMsg("");
    setShowEditModal(true);
  };

  // Open Delete Modal
  const openDelete = (user) => {
    setSelectedUser(user);
    setErrorMsg("");
    setShowDeleteModal(true);
  };

  // Handle Add User Submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      await addUser(name, email, password, role);
      setSuccessMsg(`Successfully registered ${name} to the team!`);
      // Reset state
      setName("");
      setEmail("");
      setPassword("");
      setRole("crew");
      setShowAddModal(false);
    } catch (err) {
      setErrorMsg(err.message || "Failed to register user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Edit User Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      await updateUser(selectedUser.id, { name, email, password, role });
      setSuccessMsg(`Successfully updated ${name}'s profile.`);
      setShowEditModal(false);
      setSelectedUser(null);
    } catch (err) {
      setErrorMsg(err.message || "Failed to update profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete User Confirm
  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      await deleteUser(selectedUser.id);
      setSuccessMsg(`Revoked workspace access for ${selectedUser.name}.`);
      setShowDeleteModal(false);
      setSelectedUser(null);
    } catch (err) {
      setErrorMsg(err.message || "Failed to revoke account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Create Dynamic Custom Role
  const handleAddRoleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);

    if (!roleName.trim()) {
      setErrorMsg("Please provide a name for this custom role.");
      setIsSubmitting(false);
      return;
    }

    if (rolePermissions.length === 0) {
      setErrorMsg("Please select at least one permission page scope.");
      setIsSubmitting(false);
      return;
    }

    try {
      await addRole(roleName, rolePermissions);
      setSuccessMsg(
        `Successfully configured dynamic custom role: ${roleName}!`,
      );
      setRoleName("");
      setRolePermissions([
        "/dashboard",
        "/dashboard/calendar",
        "/dashboard/contacts",
      ]);
      setShowAddRoleModal(false);
    } catch (err) {
      setErrorMsg(err.message || "Failed to create dynamic role.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePermission = (path) => {
    setRolePermissions((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path],
    );
  };

  const handleDeleteRole = async (roleId, roleName) => {
    if (
      confirm(
        `Are you absolutely sure you want to permanently delete the custom role '${roleName}'?`,
      )
    ) {
      try {
        setErrorMsg("");
        await deleteRole(roleId);
        setSuccessMsg(`Successfully purged custom role '${roleName}'.`);
      } catch (err) {
        alert(err.message || "Failed to delete role.");
      }
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* 1. Header Welcome Banner */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute right-[-10%] top-[-40%] w-[40%] h-[180%] bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            RBAC Access Controls
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-3">
            Manage Team & Roles
          </h1>
          <p className="text-xs text-foreground/50 font-medium max-w-xl">
            Authorize employee credentials, configure custom roles on-demand,
            and assign precise page access levels. Updates persist instantly
            across D1.
          </p>
        </div>

        <div className="flex gap-3 shrink-0 relative z-10 self-start md:self-center">
          {activeTab === "users" ? (
            <button
              onClick={() => {
                setName("");
                setEmail("");
                setPassword("");
                setRole(roles[0]?.id || "crew");
                setErrorMsg("");
                setShowAddModal(true);
              }}
              className="px-5 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center gap-2 transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Invite New Employee</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setRoleName("");
                setRolePermissions([
                  "/dashboard",
                  "/dashboard/calendar",
                  "/dashboard/contacts",
                ]);
                setErrorMsg("");
                setShowAddRoleModal(true);
              }}
              className="px-5 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Custom Role</span>
            </button>
          )}
        </div>
      </div>

      {/* Segmented Tab Selector */}
      <div className="flex gap-2 p-1.5 bg-foreground/[0.02] border border-card-border rounded-2xl max-w-sm shrink-0">
        <button
          onClick={() => setActiveTab("users")}
          className={`flex-1 py-2.5 text-[10px] font-extrabold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
            activeTab === "users"
              ? "bg-forest text-white shadow-md"
              : "text-foreground/45 hover:text-foreground"
          }`}
        >
          Employee Accounts ({users.length})
        </button>
        <button
          onClick={() => setActiveTab("roles")}
          className={`flex-1 py-2.5 text-[10px] font-extrabold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
            activeTab === "roles"
              ? "bg-forest text-white shadow-md"
              : "text-foreground/45 hover:text-foreground"
          }`}
        >
          Security Roles ({roles.length})
        </button>
      </div>

      {/* Dynamic Toasts Alert */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 bg-emerald-500/10 border border-emerald-500/25 text-emerald-base rounded-2xl text-xs font-bold flex items-center gap-2.5"
          >
            <CheckCircle className="w-4.5 h-4.5" />
            <span>{successMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Main Tab Contents */}
      <AnimatePresence mode="wait">
        {activeTab === "users" ? (
          <motion.div
            key="users-grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {users.map((user) => {
              const isMe = user.id === currentUser.id;
              const showPass = visiblePasswords[user.id] || false;
              const matchedRole = roles.find((r) => r.id === user.role);
              return (
                <div
                  key={user.id}
                  className="glass-panel p-6 rounded-3xl relative overflow-hidden group hover:border-emerald-500/20 transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Header badge */}
                    <div className="flex justify-between items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-bold text-emerald-base text-base">
                        {user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>

                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider border ${
                          user.role === "admin"
                            ? "bg-emerald-500/10 text-emerald-base border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                        }`}
                      >
                        {matchedRole ? matchedRole.name : user.role}
                      </span>
                    </div>

                    {/* Details */}
                    <div>
                      <h3 className="text-base font-extrabold text-foreground tracking-tight">
                        {user.name}{" "}
                        {isMe && (
                          <span className="text-[10px] text-foreground/30 font-bold ml-1">
                            (You)
                          </span>
                        )}
                      </h3>

                      <div className="space-y-2 mt-4 text-xs font-semibold text-foreground/60">
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-foreground/35 shrink-0" />
                          <span className="truncate">{user.email}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 pt-4 border-t border-card-border/60 flex items-center gap-3 justify-end">
                    <button
                      onClick={() => openEdit(user)}
                      className="p-2 rounded-xl border border-card-border hover:border-emerald-500/30 hover:bg-emerald-500/5 text-foreground/45 hover:text-emerald-base transition-all cursor-pointer"
                      title="Edit Profile"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => openDelete(user)}
                      disabled={isMe}
                      className={`p-2 rounded-xl border border-card-border transition-all ${
                        isMe
                          ? "opacity-30 cursor-not-allowed"
                          : "hover:border-rose-500/30 hover:bg-rose-500/5 text-foreground/45 hover:text-rose-600 cursor-pointer"
                      }`}
                      title={
                        isMe ? "Cannot revoke your own access" : "Revoke Access"
                      }
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            key="roles-grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {roles.map((itemRole) => {
              const totalPerms = itemRole.permissions.length;
              return (
                <div
                  key={itemRole.id}
                  className="glass-panel p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between min-h-[300px] hover:border-emerald-500/20 transition-all duration-300"
                >
                  <div className="space-y-5">
                    {/* Header */}
                    <div className="flex justify-between items-center gap-2">
                      <h3 className="text-sm font-extrabold text-foreground tracking-tight flex items-center gap-1.5">
                        <Shield className="w-4.5 h-4.5 text-emerald-base" />
                        <span>{itemRole.name}</span>
                      </h3>

                      {itemRole.isSystem ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[8px] font-extrabold text-emerald-base uppercase tracking-widest flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" />
                          <span>System</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[8px] font-extrabold text-amber-500 uppercase tracking-widest">
                          Custom
                        </span>
                      )}
                    </div>

                    {/* Permissions list summary */}
                    <div className="space-y-2.5">
                      <span className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest block border-b border-card-border pb-1">
                        Page Scope Permissions ({totalPerms}/
                        {AVAILABLE_PATHS.length})
                      </span>

                      <div className="grid grid-cols-1 gap-2 max-h-36 overflow-y-auto pr-1">
                        {AVAILABLE_PATHS.map((scope) => {
                          const hasAccess = itemRole.permissions.includes(
                            scope.path,
                          );
                          return (
                            <div
                              key={scope.path}
                              className={`flex items-center gap-2 text-[10px] font-semibold leading-none ${
                                hasAccess
                                  ? "text-foreground"
                                  : "text-foreground/30"
                              }`}
                            >
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  hasAccess
                                    ? "text-emerald-base"
                                    : "text-foreground/15"
                                }`}
                              />
                              <span>{scope.name}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {!itemRole.isSystem && (
                    <div className="mt-6 pt-4 border-t border-card-border/60 flex items-center justify-between">
                      <span className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest">
                        Custom Role controls
                      </span>

                      <button
                        onClick={() =>
                          handleDeleteRole(itemRole.id, itemRole.name)
                        }
                        className="px-3.5 py-2 rounded-xl bg-rose-500/5 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/10 text-rose-500 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Purge Role</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. MODAL: Add Employee Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="fixed inset-0 bg-forest/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-background border border-card-border rounded-3xl w-full max-w-md p-8 relative z-10 shadow-2xl space-y-6 overflow-hidden"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-base" />
                  <h3 className="font-serif font-extrabold text-lg text-foreground tracking-tight">
                    Invite Team Member
                  </h3>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-lg text-foreground/35 hover:text-foreground hover:bg-foreground/5 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Elena Rostova"
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background outline-none transition-all placeholder:text-foreground/30"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. elena@greendesk.com"
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background outline-none transition-all placeholder:text-foreground/30"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Password Code
                  </label>
                  <input
                    required
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Set starting password"
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background outline-none transition-all placeholder:text-foreground/30"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Security Scope (Role)
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background outline-none transition-all"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50 transition-all mt-6"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <span>Register Account</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. MODAL: Edit Employee Modal */}
      <AnimatePresence>
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEditModal(false)}
              className="fixed inset-0 bg-forest/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-background border border-card-border rounded-3xl w-full max-w-md p-8 relative z-10 shadow-2xl space-y-6 overflow-hidden"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-base" />
                  <h3 className="font-serif font-extrabold text-lg text-foreground tracking-tight">
                    Edit Profile Details
                  </h3>
                </div>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="p-1 rounded-lg text-foreground/35 hover:text-foreground hover:bg-foreground/5 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Reset Password (leave blank to keep current)
                  </label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new secure password"
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background outline-none transition-all placeholder:text-foreground/30"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Security Scope (Role)
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    disabled={selectedUser?.id === currentUser.id}
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background outline-none transition-all disabled:opacity-50"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50 transition-all mt-6"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <span>Update Profile</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. MODAL: Warning Delete Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteModal(false)}
              className="fixed inset-0 bg-forest/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-background border border-card-border rounded-3xl w-full max-w-sm p-8 relative z-10 shadow-2xl space-y-6 overflow-hidden"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-full">
                  <AlertTriangle className="w-6 h-6" />
                </div>

                <div>
                  <h3 className="font-serif font-extrabold text-base text-foreground tracking-tight">
                    Revoke Workspace Access?
                  </h3>
                  <p className="text-xs text-foreground/50 leading-relaxed font-semibold mt-2">
                    Are you sure you want to permanently revoke credentials for
                    **{selectedUser?.name}**? This employee will instantly lose
                    all Edge session access.
                  </p>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-3.5 rounded-xl text-xs font-bold border border-card-border hover:bg-foreground/5 text-foreground transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>

                <button
                  onClick={handleDeleteConfirm}
                  disabled={isSubmitting}
                  className="flex-1 py-3.5 rounded-xl text-xs font-extrabold text-white bg-rose-600 hover:bg-rose-700 border border-rose-700/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <span>Confirm Revoke</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. MODAL: Create Dynamic Custom Role Modal */}
      <AnimatePresence>
        {showAddRoleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddRoleModal(false)}
              className="fixed inset-0 bg-forest/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-background border border-card-border rounded-3xl w-full max-w-lg p-8 relative z-10 shadow-2xl space-y-6 overflow-hidden"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-emerald-base" />
                  <h3 className="font-serif font-extrabold text-lg text-foreground tracking-tight">
                    Configure Custom Security Role
                  </h3>
                </div>
                <button
                  onClick={() => setShowAddRoleModal(false)}
                  className="p-1 rounded-lg text-foreground/35 hover:text-foreground hover:bg-foreground/5 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleAddRoleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider">
                    Role Name / Title
                  </label>
                  <input
                    required
                    type="text"
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    placeholder="e.g. Operations Manager, Accountant..."
                    className="w-full px-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base focus:bg-background outline-none transition-all placeholder:text-foreground/30"
                  />
                </div>

                {/* Checkboxes List for Custom permissions scopes */}
                <div className="space-y-2">
                  <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-wider block">
                    Page Scope Access Privileges
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl max-h-56 overflow-y-auto">
                    {AVAILABLE_PATHS.map((itemPath) => {
                      const isChecked = rolePermissions.includes(itemPath.path);
                      return (
                        <div
                          key={itemPath.path}
                          onClick={() => handleTogglePermission(itemPath.path)}
                          className="flex items-center gap-2.5 cursor-pointer select-none group"
                        >
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                              isChecked
                                ? "bg-emerald-base border-emerald-base text-white"
                                : "border-card-border group-hover:border-emerald-base/40 bg-background"
                            }`}
                          >
                            {isChecked && (
                              <CheckCircle2 className="w-3 h-3 text-white fill-current" />
                            )}
                          </div>
                          <span
                            className={`text-[11px] font-semibold transition-colors ${
                              isChecked
                                ? "text-foreground font-bold"
                                : "text-foreground/50"
                            }`}
                          >
                            {itemPath.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50 transition-all mt-4"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <span>Register Security Role</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
