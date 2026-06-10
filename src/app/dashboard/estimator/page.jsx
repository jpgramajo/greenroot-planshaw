"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import Modal from "@/components/Modal";
import {
  Inbox,
  Search,
  UserPlus,
  CheckCircle2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  ShieldAlert,
  ExternalLink,
  ClipboardList,
  LayoutDashboard,
} from "lucide-react";
import Link from "next/link";

export default function EstimatorPage() {
  const {
    currentUser,
    serviceRequests,
    addClient,
    updateServiceRequestStatus,
    deleteServiceRequest,
  } = useApp();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Selected request modal details
  const [selectedReq, setSelectedReq] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(null);
  const [opError, setOpError] = useState("");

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
            Consultation Manager Restricted
          </h2>
          <p className="text-xs text-foreground/50 leading-relaxed font-semibold">
            Your authorization credential key (Field Lead) does not possess
            permission scopes to access the client solicitation pipeline. Please
            contact Director Jared Vance.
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

  // Summary Metrics
  const totalRequests = serviceRequests.length;
  const pendingRequests = serviceRequests.filter(
    (r) => r.status === "pending",
  ).length;
  const registeredRequests = serviceRequests.filter(
    (r) => r.status === "registered",
  ).length;

  // Search & Filter pipeline
  const filteredRequests = serviceRequests.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.serviceType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      statusFilter === "all" ? true : r.status === statusFilter;

    return matchesSearch && matchesFilter;
  });

  // Action: Register Request as CRM Client
  const handleRegisterClient = async (req) => {
    setIsRegistering(true);
    setOpError("");
    setRegistrationSuccess(null);

    try {
      // 1. Create client contact
      await addClient({
        name: req.name,
        email: req.email,
        phone: req.phone,
        address: req.address,
        status: "active",
        notes: `Registered from online consultation request on ${req.date}. Service interest: ${req.serviceType}. Client notes: ${req.notes || "None provided"}`,
        latitude: 26.6908, // Palm Beach default GPS latitude
        longitude: -80.0378, // Palm Beach default GPS longitude
      });

      // 2. Update status to 'registered' in D1
      await updateServiceRequestStatus(req.id, "registered");

      setRegistrationSuccess(req.name);
      // Update selected modal details state to show registered status
      setSelectedReq((prev) =>
        prev ? { ...prev, status: "registered" } : null,
      );

      setTimeout(() => {
        setRegistrationSuccess(null);
        setSelectedReq(null);
      }, 3000);
    } catch (err) {
      setOpError(err.message || "Failed to register request as CRM client.");
    } finally {
      setIsRegistering(false);
    }
  };

  // Action: Delete/Archive Request
  const handleDeleteRequest = async (id) => {
    if (
      !confirm(
        "Are you sure you want to archive and permanently delete this service request?",
      )
    )
      return;
    try {
      await deleteServiceRequest(id);
      setSelectedReq(null);
    } catch (err) {
      alert("Failed to delete service request.");
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Pipeline Management
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-2.5">
            Service Consultation Requests
          </h1>
          <p className="text-xs text-foreground/50 font-medium">
            Manage incoming residential lawn and design consultation requests
            submitted publicly by South Florida estate prospects.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="px-4 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 self-start sm:self-center"
        >
          <span>Open Public Request Form</span>
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>

      {/* 2. Key Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Metric 1: Total requests */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
              Total Submissions
            </span>
            <Inbox className="w-5 h-5 text-foreground/40" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground mt-4">
            {totalRequests} Requests
          </h2>
          <p className="text-[10px] text-foreground/40 font-semibold mt-1">
            Consultation leads logged in system
          </p>
        </div>

        {/* Metric 2: Pending consultations */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
              Pending Review
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[8px] font-extrabold uppercase tracking-widest">
              Awaiting Action
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-amber-500 mt-4">
            {pendingRequests} Pending
          </h2>
          <p className="text-[10px] text-foreground/40 font-semibold mt-1">
            Awaiting client registration pipeline
          </p>
        </div>

        {/* Metric 3: Registered */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
              Registered Clients
            </span>
            <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-lg shadow-sm">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-emerald-base mt-4">
            {registeredRequests} Registered
          </h2>
          <p className="text-[10px] text-foreground/40 font-semibold mt-1">
            Leads mapped as active contacts
          </p>
        </div>
      </div>

      {/* 3. Controls Bar */}
      <div className="glass-panel p-5 rounded-3xl flex flex-col md:flex-row md:items-center gap-4 justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search request detail name, address..."
            className="w-full pl-10 pr-4 py-2.5 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all placeholder:text-foreground/35"
          />
        </div>

        {/* Filter triggers */}
        <div className="flex items-center gap-2 self-start md:self-center">
          <button
            onClick={() => setStatusFilter("all")}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              statusFilter === "all"
                ? "bg-foreground/5 text-foreground border border-card-border"
                : "text-foreground/50 hover:text-foreground bg-transparent"
            }`}
          >
            Show All
          </button>
          <button
            onClick={() => setStatusFilter("pending")}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              statusFilter === "pending"
                ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                : "text-foreground/50 hover:text-foreground bg-transparent"
            }`}
          >
            Pending ({pendingRequests})
          </button>
          <button
            onClick={() => setStatusFilter("registered")}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              statusFilter === "registered"
                ? "bg-emerald-500/10 text-emerald-base border border-emerald-500/20"
                : "text-foreground/50 hover:text-foreground bg-transparent"
            }`}
          >
            Registered ({registeredRequests})
          </button>
        </div>
      </div>

      {/* 4. Requests Logs Grid Table */}
      <div className="glass-panel p-6 rounded-3xl space-y-6">
        <div className="flex items-center justify-between border-b border-card-border/60 pb-4">
          <h2 className="text-base font-extrabold text-foreground font-sans tracking-tight">
            Consultation Backlog Registry
          </h2>
          <span className="px-2.5 py-1 rounded-full bg-foreground/[0.03] border border-card-border text-[9px] font-bold text-foreground/50">
            {filteredRequests.length} Leads found
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-semibold">
            <thead>
              <tr className="border-b border-card-border/80 text-[10px] text-foreground/40 uppercase tracking-wider">
                <th className="pb-4 font-extrabold">Prospect Details</th>
                <th className="pb-4 font-extrabold">Estate Address</th>
                <th className="pb-4 font-extrabold">Requested Specialty</th>
                <th className="pb-4 font-extrabold">Status Badge</th>
                <th className="pb-4 text-right font-extrabold">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border/40 font-medium">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-xs text-foreground/45"
                  >
                    No service requests matching your selection were found.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr key={req.id} className="group hover:bg-foreground/[0.01]">
                    {/* Details */}
                    <td className="py-4.5">
                      <div className="font-bold text-foreground leading-snug">
                        {req.name}
                      </div>
                      <div className="text-[9.5px] text-foreground/40 font-semibold mt-0.5 space-y-0.5">
                        <p>{req.email}</p>
                        <p>{req.phone}</p>
                      </div>
                    </td>

                    {/* Address */}
                    <td
                      className="py-4.5 text-foreground/75 font-semibold max-w-[200px] truncate"
                      title={req.address}
                    >
                      {req.address}
                    </td>

                    {/* Service Type */}
                    <td className="py-4.5">
                      <span className="inline-flex px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest border bg-emerald-500/10 text-emerald-base border-emerald-500/20">
                        {req.serviceType.split(" & ")[0]}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-4.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest border ${
                          req.status === "pending"
                            ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                            : "bg-emerald-500/15 text-emerald-base border-emerald-500/30"
                        }`}
                      >
                        {req.status === "pending" ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                            <span>Pending</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-base shrink-0" />
                            <span>Registered</span>
                          </>
                        )}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="py-4.5 text-right">
                      <button
                        onClick={() => setSelectedReq(req)}
                        className="px-3 py-1.5 rounded-xl border border-card-border bg-foreground/[0.01] hover:bg-foreground/[0.04] text-foreground/70 hover:text-emerald-base text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer"
                      >
                        Review Briefing
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Briefing Details & Register Client Modal */}
      <Modal
        isOpen={!!selectedReq}
        onClose={() => setSelectedReq(null)}
        title="Service Request Briefing"
      >
        {selectedReq && (
          <div className="space-y-6">
            {/* Header Success / Error info */}
            {registrationSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-xl text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  Registered {registrationSuccess} successfully as an active CRM
                  client!
                </span>
              </div>
            )}

            {opError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>{opError}</span>
              </div>
            )}

            {/* Estate client contact details card */}
            <div className="p-4 bg-foreground/[0.01] border border-card-border rounded-2xl space-y-3.5">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-base font-extrabold text-foreground tracking-tight">
                    {selectedReq.name}
                  </h4>
                  <p className="text-[10px] text-foreground/40 font-bold uppercase tracking-wider mt-0.5">
                    Submitted on {selectedReq.date}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest border ${
                    selectedReq.status === "pending"
                      ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                      : "bg-emerald-500/15 text-emerald-base border-emerald-500/30"
                  }`}
                >
                  {selectedReq.status}
                </span>
              </div>

              {/* Contact parameters list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs text-foreground/75 font-semibold pt-3 border-t border-card-border/50">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-base shrink-0" />
                  <span>{selectedReq.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-base shrink-0" />
                  <span>{selectedReq.email}</span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <MapPin className="w-4 h-4 text-emerald-base shrink-0" />
                  <span className="truncate" title={selectedReq.address}>
                    {selectedReq.address}
                  </span>
                </div>
              </div>
            </div>

            {/* Requested Specialty */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Requested Specialty Service Type
              </label>
              <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 text-emerald-base rounded-xl text-xs font-bold flex items-center gap-2 w-fit">
                <ClipboardList className="w-4 h-4 text-emerald-base shrink-0" />
                <span>{selectedReq.serviceType}</span>
              </div>
            </div>

            {/* Briefing notes */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Client Property Description & Briefing Memo
              </label>
              <div className="p-4 bg-foreground/[0.02] border border-card-border rounded-xl text-xs font-semibold text-foreground/75 leading-relaxed min-h-[80px]">
                {selectedReq.notes ||
                  "No property description details memo provided by the applicant."}
              </div>
            </div>

            {/* Dynamic Interactive Operations Actions */}
            <div className="flex gap-3 pt-3 border-t border-card-border/50">
              {/* Register Client */}
              {selectedReq.status === "pending" ? (
                <button
                  onClick={() => handleRegisterClient(selectedReq)}
                  disabled={isRegistering}
                  className="flex-1 py-3.5 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  {isRegistering ? (
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Register as active Client</span>
                    </>
                  )}
                </button>
              ) : (
                <div className="flex-1 py-3 bg-emerald-500/5 border border-emerald-500/15 text-emerald-base rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-base" />
                  <span>Already Registered in CRM</span>
                </div>
              )}

              {/* Delete lead */}
              <button
                onClick={() => handleDeleteRequest(selectedReq.id)}
                className="px-4.5 py-3.5 rounded-xl border border-rose-500/25 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 flex items-center justify-center gap-2 cursor-pointer transition-all shrink-0"
                title="Archive service request lead"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
