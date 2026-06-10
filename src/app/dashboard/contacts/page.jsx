"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "@/components/Modal";
import OSMMap from "@/components/OSMMap";
import {
  Users,
  Plus,
  Search,
  Phone,
  MapPin,
  FileText,
  DollarSign,
  Trash2,
  CreditCard,
  History,
  AlertCircle,
} from "lucide-react";

export default function ContactsPage() {
  const {
    clients,
    addClient,
    updateClient,
    deleteClient,
    jobs,
    transactions,
    addTransaction,
  } = useApp();
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  // Client selection drawer
  const [selectedClient, setSelectedClient] = useState(null);

  // Modals States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Automatically select a client if deep-linked via select parameter (e.g. from global search)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const selectId = params.get("select");
      if (selectId && clients.length > 0) {
        const matched = clients.find((c) => c.id === selectId);
        if (matched) {
          setSelectedClient(matched);
        }
      }
    }
  }, [clients]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // Add Form States
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formLatitude, setFormLatitude] = useState("26.7056");
  const [formLongitude, setFormLongitude] = useState("-80.0364");
  const [formError, setFormError] = useState("");
  const [isGeocoding, setIsGeocoding] = useState(false);

  const handleGeocode = async () => {
    if (!formAddress) {
      setFormError("Please enter an address first.");
      return;
    }
    setIsGeocoding(true);
    setFormError("");
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formAddress)}&limit=1`,
      );
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setFormLatitude(parseFloat(lat).toFixed(6));
        setFormLongitude(parseFloat(lon).toFixed(6));
      } else {
        setFormError(
          "Address not found on OpenStreetMap. Try dragging the pin manually.",
        );
      }
    } catch (err) {
      console.error("Geocoding failed:", err);
      setFormError(
        "Geocoding service unavailable. Please drag the pin or enter coordinates manually.",
      );
    } finally {
      setIsGeocoding(false);
    }
  };

  // Payment Form States
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentError, setPaymentError] = useState("");

  // Filter clients
  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Submit client creation
  const handleAddSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!formName || !formPhone || !formAddress) {
      setFormError("Name, phone and address are required.");
      return;
    }

    addClient({
      name: formName,
      email:
        formEmail || `${formName.toLowerCase().replace(" ", "")}@palmbeach.com`,
      phone: formPhone,
      address: formAddress,
      status: "active",
      notes: formNotes,
      latitude: parseFloat(formLatitude) || 50,
      longitude: parseFloat(formLongitude) || 50,
    });

    setIsAddModalOpen(false);
    setFormName("");
    setFormEmail("");
    setFormPhone("");
    setFormAddress("");
    setFormNotes("");
  };

  // Record payment from client (reduces outstanding balance & registers income)
  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    setPaymentError("");

    if (!selectedClient) return;

    const amountNum = parseFloat(paymentAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setPaymentError("Please enter a valid payment amount.");
      return;
    }

    if (amountNum > selectedClient.balance) {
      setPaymentError(
        `Amount exceeds outstanding client balance of $${selectedClient.balance}.`,
      );
      return;
    }

    // Reduce balance
    const newBalance = selectedClient.balance - amountNum;
    updateClient(selectedClient.id, { balance: newBalance });
    // Register accounting inflow transaction
    addTransaction({
      type: "income",
      amount: amountNum,
      date: new Date().toISOString().split("T")[0],
      category: "Client Payment",
      description: `Collected Outstanding Balance: ${selectedClient.name}`,
    });

    // Sync selected client state
    setSelectedClient({
      ...selectedClient,
      balance: newBalance,
    });

    setIsPaymentModalOpen(false);
    setPaymentAmount("");
  };

  const clientJobs = selectedClient
    ? jobs.filter((j) => j.clientId === selectedClient.id)
    : [];

  return (
    <div className="space-y-8 pb-10">
      {/* 1. Header and Add Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Estate Registry
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-2.5">
            Client Directory CRM
          </h1>
          <p className="text-xs text-foreground/50 font-medium">
            Manage estate contact profiles, outstanding invoices, botanical
            notes, and geolocations.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Client</span>
        </button>
      </div>

      {/* 2. Client Grid Layout */}
      <div className="space-y-6">
        {/* Search bar */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clients by name, address..."
            className="w-full pl-10 pr-4 py-2.5 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border hover:border-emerald-500/20 focus:border-emerald-base focus:bg-background/80 outline-none transition-all placeholder:text-foreground/35"
          />
        </div>

        {/* Dynamic Catalog Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map((client) => {
            const hasBalance = client.balance > 0;
            return (
              <div
                key={client.id}
                onClick={() => setSelectedClient(client)}
                className={`glass-panel p-6 rounded-3xl cursor-pointer hover:border-emerald-500/35 transition-all duration-300 relative group/card flex flex-col justify-between min-h-[220px] ${
                  selectedClient?.id === client.id
                    ? "border-emerald-base bg-emerald-500/5 shadow-md"
                    : ""
                }`}
              >
                {/* Outstanding balance tag */}
                {hasBalance && (
                  <span className="absolute top-4 right-4 px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[8px] font-extrabold uppercase tracking-widest animate-pulse">
                    ${client.balance.toFixed(2)} Due
                  </span>
                )}

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-base font-bold text-sm">
                      {client.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-foreground group-hover/card:text-emerald-base transition-colors leading-snug">
                        {client.name}
                      </h3>
                      <span
                        className={`inline-flex px-1.5 py-0.5 rounded text-[7px] font-extrabold uppercase mt-1 border ${
                          client.status === "active"
                            ? "bg-emerald-500/10 text-emerald-base border-emerald-500/20"
                            : "bg-foreground/5 text-foreground/40 border-card-border"
                        }`}
                      >
                        {client.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-[10px] font-semibold text-foreground/50 pt-2 border-t border-card-border/50">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-emerald-base shrink-0" />
                      <span>{client.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-base shrink-0" />
                      <span className="truncate max-w-[200px]">
                        {client.address}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 text-[9px] font-extrabold uppercase tracking-widest text-emerald-base flex items-center gap-1.5 group-hover/card:translate-x-1 transition-transform">
                  <span>View full operations drawer</span>
                  <span>→</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Sliding Detail Drawer Side overlay (dynamic) */}
      <AnimatePresence>
        {selectedClient && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedClient(null)}
              className="fixed inset-0 z-40 bg-forest/30 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ x: "100%", opacity: 0.9 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed right-0 top-0 h-full w-full sm:w-[500px] bg-background border-l border-card-border/75 shadow-2xl z-40 overflow-y-auto flex flex-col justify-between"
            >
              <div className="p-8 md:p-10 space-y-8">
                {/* Header Drawer */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5">
                    <Users className="w-5.5 h-5.5 text-emerald-base" />
                    <h3 className="font-serif font-extrabold text-base text-foreground tracking-tight">
                      Client Operations Profile
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedClient(null)}
                    className="p-1.5 rounded-lg text-foreground/45 hover:text-foreground hover:bg-foreground/5 border border-transparent hover:border-card-border transition-all"
                  >
                    Close
                  </button>
                </div>

                {/* Profile Core summary */}
                <div className="p-6 bg-foreground/[0.01] border border-card-border/80 rounded-3xl space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-base font-bold text-lg">
                      {selectedClient.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-foreground tracking-tight leading-snug">
                        {selectedClient.name}
                      </h2>
                      <p className="text-[10px] text-foreground/45 font-bold uppercase tracking-wider mt-0.5">
                        {selectedClient.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-card-border/50 pt-4 text-[10px] font-semibold text-foreground/60">
                    <div className="space-y-1">
                      <span className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest block">
                        Direct Phone
                      </span>
                      <span className="text-foreground font-bold">
                        {selectedClient.phone}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest block">
                        GPS Coordinates
                      </span>
                      <span className="text-foreground font-bold">
                        {selectedClient.latitude.toFixed(4)},{" "}
                        {selectedClient.longitude.toFixed(4)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 border-t border-card-border/50 pt-4 text-[10px]">
                    <span className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest block">
                      Estate Property Address
                    </span>
                    <span className="text-foreground font-bold leading-relaxed">
                      {selectedClient.address}
                    </span>
                  </div>
                </div>

                {/* Estate Location Map Card */}
                <div className="p-6 bg-foreground/[0.01] border border-card-border/80 rounded-3xl space-y-3">
                  <span className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest block flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-base" />
                    <span>Estate Location Map</span>
                  </span>
                  <div className="w-full h-44 rounded-2xl overflow-hidden border border-card-border/60 relative">
                    <OSMMap
                      center={[
                        selectedClient.latitude,
                        selectedClient.longitude,
                      ]}
                      zoom={15}
                      markers={[
                        {
                          lat: selectedClient.latitude,
                          lng: selectedClient.longitude,
                          popupText: selectedClient.name,
                        },
                      ]}
                      className="w-full h-full"
                    />
                  </div>
                </div>

                {/* Financial balance box */}
                <div className="p-6 bg-foreground/[0.01] border border-card-border/80 rounded-3xl flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest block">
                      Outstanding Balance
                    </span>
                    <h3
                      className={`text-xl font-extrabold mt-1 tracking-tight ${selectedClient.balance > 0 ? "text-rose-500" : "text-emerald-base"}`}
                    >
                      ${selectedClient.balance.toFixed(2)}
                    </h3>
                  </div>

                  {selectedClient.balance > 0 && (
                    <button
                      onClick={() => setIsPaymentModalOpen(true)}
                      className="px-4 py-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-widest text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Record Payment</span>
                    </button>
                  )}
                </div>

                {/* Botanical/Landscaping notes */}
                {selectedClient.notes && (
                  <div className="p-6 bg-foreground/[0.01] border border-card-border/80 rounded-3xl space-y-2">
                    <span className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest block flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-emerald-base" />
                      <span>Botanical Integrity Notes</span>
                    </span>
                    <p className="text-[10px] text-foreground/50 leading-relaxed font-semibold">
                      {selectedClient.notes}
                    </p>
                  </div>
                )}

                {/* Historical Jobs List */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-card-border pb-2">
                    <History className="w-4 h-4 text-emerald-base" />
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Scheduled Job History
                    </h4>
                  </div>

                  {clientJobs.length === 0 ? (
                    <p className="text-[10px] text-foreground/40 font-semibold italic text-center py-4">
                      No jobs booked in history logs.
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                      {clientJobs.map((job) => (
                        <div
                          key={job.id}
                          className="p-3.5 bg-foreground/[0.01] border border-card-border rounded-2xl flex justify-between items-center text-[10px] font-semibold"
                        >
                          <div>
                            <h5 className="font-bold text-foreground">
                              {job.serviceType}
                            </h5>
                            <p className="text-[9px] text-foreground/45 mt-0.5">
                              {job.date} at {job.time}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase border ${
                              job.status === "Completed"
                                ? "bg-emerald-500/10 text-emerald-base border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                            }`}
                          >
                            {job.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Delete client controller */}
              <div className="p-6 border-t border-card-border bg-foreground/[0.01] flex items-center justify-between">
                <span className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest">
                  Client Control Console
                </span>
                <button
                  onClick={() => {
                    if (
                      confirm(
                        `Are you absolutely sure you want to purge ${selectedClient.name} from the CRM?`,
                      )
                    ) {
                      deleteClient(selectedClient.id);
                      setSelectedClient(null);
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl border border-transparent hover:border-rose-500/10 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Purge Registry</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 4. CRM Client Creator Dialog Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Client to CRM Registry"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Client Full Name
              </label>
              <input
                required
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Victoria Vanderbilt"
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>
            {/* Phone */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Direct Phone
              </label>
              <input
                required
                type="text"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="e.g. +1 (561) 555-1234"
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Email Profile
            </label>
            <input
              type="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              placeholder="e.g. victoria@vanderbilt.com"
              className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
            />
          </div>

          {/* Address with Geocode Trigger */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Estate Property Address (Florida)
            </label>
            <div className="flex gap-2.5">
              <input
                required
                type="text"
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
                placeholder="e.g. 104 Country Club Road, Palm Beach, FL"
                className="flex-1 px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />

              <button
                type="button"
                onClick={handleGeocode}
                disabled={isGeocoding}
                className="px-4 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-sm transition-all disabled:opacity-50 cursor-pointer shrink-0"
              >
                {isGeocoding ? "Locating..." : "Locate on Map"}
              </button>
            </div>
          </div>

          {/* Interactive OSM Map inside Modal */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest block">
              Interactive Map Selector (Drag Pin to Fine-Tune Location)
            </label>
            <div className="w-full h-44 rounded-2xl overflow-hidden border border-card-border/60 relative">
              <OSMMap
                center={[
                  parseFloat(formLatitude) || 26.7056,
                  parseFloat(formLongitude) || -80.0364,
                ]}
                zoom={14}
                markers={[
                  {
                    lat: parseFloat(formLatitude) || 26.7056,
                    lng: parseFloat(formLongitude) || -80.0364,
                    draggable: true,
                    onDragEnd: (lat, lng) => {
                      setFormLatitude(lat.toFixed(6));
                      setFormLongitude(lng.toFixed(6));
                    },
                  },
                ]}
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Map Coordinates Read-out / Manual inputs */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
            <div className="space-y-1">
              <label className="text-[8px] text-emerald-base font-bold uppercase tracking-widest">
                GPS Latitude
              </label>
              <input
                required
                type="number"
                step="0.000001"
                value={formLatitude}
                onChange={(e) => setFormLatitude(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold rounded-lg bg-background border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[8px] text-emerald-base font-bold uppercase tracking-widest">
                GPS Longitude
              </label>
              <input
                required
                type="number"
                step="0.000001"
                value={formLongitude}
                onChange={(e) => setFormLongitude(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold rounded-lg bg-background border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>
            <p className="text-[8px] text-foreground/40 font-bold uppercase tracking-wider col-span-2 text-center mt-1 leading-normal">
              Draggability synchronizes coordinates instantly. Correct GPS
              centers dispatch maps.
            </p>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Specialized Botanical/Pruning Notes
            </label>
            <textarea
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              rows={3}
              placeholder="e.g. Soil requires organic nitrogen additives. St. Augustine turf."
              className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <span>Register New Client</span>
          </button>
        </form>
      </Modal>

      {/* 5. Collect Payment Record Dialog Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={`Record Payment from ${selectedClient?.name}`}
      >
        <form onSubmit={handlePaymentSubmit} className="space-y-4">
          {paymentError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
              <span>{paymentError}</span>
            </div>
          )}

          <p className="text-xs text-foreground/50 leading-relaxed font-semibold">
            Apply cash/card collection to the active outstanding balance. This
            will reduce client balance and automatically log double-entry
            bookkeeping inflows.
          </p>

          <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex justify-between items-center text-xs">
            <span className="text-foreground/45 font-bold uppercase tracking-widest">
              Due Balance
            </span>
            <span className="text-rose-500 font-extrabold">
              ${selectedClient?.balance.toFixed(2)}
            </span>
          </div>

          {/* Payment amount */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Collected Amount ($)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="number"
                step="0.01"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-3.5 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setPaymentAmount(selectedClient?.balance.toString() || "")
              }
              className="text-[9px] text-emerald-base font-extrabold uppercase tracking-widest hover:underline mt-1 block"
            >
              Collect Full outstanding balance
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <span>Record Payment & Inflow Ledger</span>
          </button>
        </form>
      </Modal>
    </div>
  );
}
