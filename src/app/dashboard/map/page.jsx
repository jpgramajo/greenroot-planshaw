"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Search,
  User,
  Compass,
  Phone,
  Navigation,
  X,
} from "lucide-react";
import Link from "next/link";
import OSMMap from "@/components/OSMMap";

export default function MapPage() {
  const { clients, jobs } = useApp();
  const [filterMode, setFilterMode] = useState("all");
  const [selectedClient, setSelectedClient] = useState(null);
  const [mapCenter, setMapCenter] = useState([26.7056, -80.0364]);
  const [mapSearchQuery, setMapSearchQuery] = useState("");

  // Today's jobs
  const todayStr = new Date().toISOString().split("T")[0];
  const todayJobs = jobs.filter((j) => j.date === todayStr);

  // Filters application
  const mappedClients = clients.filter((c) => {
    if (filterMode === "invoiced") return c.balance > 0;
    if (filterMode === "today")
      return todayJobs.some((j) => j.clientId === c.id);
    return true;
  });

  // Client search filter for listing sidebar
  const listClients = mappedClients.filter(
    (c) =>
      c.name.toLowerCase().includes(mapSearchQuery.toLowerCase()) ||
      c.address.toLowerCase().includes(mapSearchQuery.toLowerCase()),
  );

  // Selected client details helpers
  const clientTodayJob = todayJobs.find(
    (j) => j.clientId === selectedClient?.id,
  );

  const markers = mappedClients.map((c) => {
    const isTodayJob = todayJobs.some((j) => j.clientId === c.id);
    const hasDue = c.balance > 0;
    // Label/Popup text
    let statusText = "";
    if (hasDue) {
      statusText = `<span class="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[8px] font-extrabold uppercase ml-1.5">$${c.balance.toFixed(2)} Due</span>`;
    } else if (isTodayJob) {
      statusText = `<span class="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[8px] font-extrabold uppercase ml-1.5 font-sans">Scheduled Today</span>`;
    } else {
      statusText = `<span class="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-base border-emerald-500/20 text-[8px] font-extrabold uppercase ml-1.5 font-sans">Active</span>`;
    }

    return {
      lat: c.latitude,
      lng: c.longitude,
      popupText: `
        <div class="space-y-1 font-sans">
          <div class="flex items-center justify-between gap-2.5">
            <span class="font-extrabold text-xs text-foreground font-sans">${c.name}</span>
            ${statusText}
          </div>
          <div class="text-[9px] text-foreground/50 font-semibold leading-snug mt-1 font-sans">${c.address}</div>
        </div>
      `,
      onClick: () => {
        setSelectedClient(c);
        setMapCenter([c.latitude, c.longitude]);
      },
    };
  });

  return (
    <div className="space-y-8 pb-10 h-[calc(100vh-140px)] flex flex-col justify-between">
      {/* 1. Header Control Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div className="space-y-1">
          <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            GIS Live Coordinates
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-2.5">
            Dispatch Radar Map
          </h1>
          <p className="text-xs text-foreground/50 font-medium">
            Live client geolocations across Palm Beach. Plan optimal mowing
            routes and dispatch truck rigs.
          </p>
        </div>

        {/* Filter controls tab buttons */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setFilterMode("all")}
            className={`px-3.5 py-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border transition-all cursor-pointer ${
              filterMode === "all"
                ? "bg-emerald-500/10 border-emerald-base text-emerald-base shadow-sm"
                : "bg-background border-card-border text-foreground/45 hover:text-foreground hover:bg-foreground/[0.02]"
            }`}
          >
            All Estates ({clients.length})
          </button>
          <button
            onClick={() => setFilterMode("invoiced")}
            className={`px-3.5 py-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border transition-all cursor-pointer ${
              filterMode === "invoiced"
                ? "bg-rose-500/10 border-rose-500 text-rose-500 shadow-sm"
                : "bg-background border-card-border text-foreground/45 hover:text-foreground hover:bg-foreground/[0.02]"
            }`}
          >
            Due Invoices ({clients.filter((c) => c.balance > 0).length})
          </button>
          <button
            onClick={() => setFilterMode("today")}
            className={`px-3.5 py-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border transition-all cursor-pointer ${
              filterMode === "today"
                ? "bg-amber-500/10 border-amber-500 text-amber-500 shadow-sm"
                : "bg-background border-card-border text-foreground/45 hover:text-foreground hover:bg-foreground/[0.02]"
            }`}
          >
            Today's Dispatch ({todayJobs.length})
          </button>
        </div>
      </div>

      {/* 2. Main Map canvas and panels splits */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-4 gap-8 mt-6">
        {/* Client Search List Panel (1/4 width) */}
        <div className="lg:col-span-1 glass-panel p-5 rounded-3xl flex flex-col justify-between h-[500px] lg:h-auto min-h-[450px]">
          <div className="space-y-4 flex-1 min-h-0 flex flex-col">
            <span className="text-[8px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/15 max-w-max">
              Property Index
            </span>
            <h3 className="text-xs font-extrabold text-foreground uppercase tracking-wider">
              Estates Directory
            </h3>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-foreground/35 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={mapSearchQuery}
                onChange={(e) => setMapSearchQuery(e.target.value)}
                placeholder="Search estates..."
                className="w-full pl-9 pr-3 py-2.5 text-[10px] font-bold rounded-xl bg-foreground/[0.02] border border-card-border hover:border-emerald-500/20 focus:border-emerald-base focus:bg-background/80 outline-none transition-all placeholder:text-foreground/35"
              />
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 min-h-0">
              {listClients.length === 0 ? (
                <p className="text-[9px] text-foreground/45 font-bold italic text-center py-10">
                  No estates match query
                </p>
              ) : (
                listClients.map((client) => {
                  const isSelected = selectedClient?.id === client.id;
                  const isToday = todayJobs.some(
                    (j) => j.clientId === client.id,
                  );
                  const hasDue = client.balance > 0;

                  return (
                    <div
                      key={client.id}
                      onClick={() => {
                        setSelectedClient(client);
                        setMapCenter([client.latitude, client.longitude]);
                      }}
                      className={`p-3 rounded-2xl border text-[10px] font-bold cursor-pointer transition-all flex flex-col gap-1.5 ${
                        isSelected
                          ? "bg-emerald-500/10 border-emerald-base text-emerald-base shadow-sm"
                          : "bg-foreground/[0.01] border-card-border hover:border-emerald-500/20 text-foreground/60 hover:text-foreground"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold truncate max-w-[120px]">
                          {client.name}
                        </span>
                        {hasDue ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500 border border-rose-500/10 text-[7px] font-extrabold uppercase shrink-0 tracking-wider">
                            Due
                          </span>
                        ) : isToday ? (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/10 text-[7px] font-extrabold uppercase shrink-0 tracking-wider">
                            Today
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-base border-emerald-500/10 text-[7px] font-extrabold uppercase shrink-0 tracking-wider">
                            Active
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] text-foreground/45 truncate leading-none">
                        {client.address}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Interactive Geographical GIS Map (2/4 width) */}
        <div className="lg:col-span-2 glass-panel rounded-3xl overflow-hidden relative border border-card-border/80 shadow-inner flex flex-col justify-between select-none min-h-[450px]">
          {/* Dynamic Map Canvas drawing Leaflet */}
          <div className="w-full h-full relative flex-1 min-h-[inherit]">
            <OSMMap
              center={mapCenter}
              zoom={13}
              markers={markers}
              className="w-full h-full absolute inset-0"
            />

            {/* Simulated scale indicator */}
            <div className="absolute bottom-5 left-5 z-20 text-[8px] font-bold text-foreground/45 uppercase tracking-widest bg-background/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-card-border/40 pointer-events-none">
              Scale dynamic
            </div>
          </div>
        </div>

        {/* Selected Pin Details sidebar panel (1/4 width) */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {selectedClient ? (
              <motion.div
                key={selectedClient.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 flex-1 flex flex-col justify-between"
              >
                {/* Core client info card */}
                <div className="space-y-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-extrabold text-foreground leading-snug">
                        {selectedClient.name}
                      </h3>
                      <p className="text-[9px] text-foreground/40 font-bold uppercase tracking-wider mt-0.5">
                        Estate Property Node
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedClient(null)}
                      className="p-1 rounded-lg text-foreground/45 hover:text-foreground hover:bg-foreground/5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-4 bg-foreground/[0.01] border border-card-border rounded-2xl text-[10px] font-semibold text-foreground/60 space-y-3">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-emerald-base shrink-0" />
                      <span>{selectedClient.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-base shrink-0" />
                      <span className="leading-snug">
                        {selectedClient.address}
                      </span>
                    </div>
                  </div>

                  {/* Financial Due status */}
                  <div className="p-4 bg-foreground/[0.01] border border-card-border rounded-2xl flex justify-between items-center text-xs">
                    <span className="text-[9px] text-foreground/45 font-bold uppercase tracking-widest">
                      Invoiced Balance
                    </span>
                    <span
                      className={`font-extrabold ${selectedClient.balance > 0 ? "text-rose-500" : "text-emerald-base"}`}
                    >
                      ${selectedClient.balance.toFixed(2)}
                    </span>
                  </div>

                  {/* Operational Day Job status */}
                  <div className="space-y-2">
                    <h4 className="text-[9px] text-foreground/35 font-bold uppercase tracking-widest">
                      Today's Dispatch State
                    </h4>
                    {clientTodayJob ? (
                      <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl space-y-3 text-[10px] font-semibold">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-foreground">
                            {clientTodayJob.serviceType}
                          </span>
                          <span className="px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[8px] font-extrabold uppercase rounded">
                            {clientTodayJob.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-foreground/50">
                          <User className="w-3.5 h-3.5 text-emerald-base shrink-0" />
                          <span>Assigned: {clientTodayJob.assignedCrew}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-foreground/[0.01] border border-card-border rounded-2xl text-[9px] font-bold text-foreground/40 uppercase tracking-widest text-center">
                        No active stops today
                      </div>
                    )}
                  </div>
                </div>

                {/* Operations links */}
                <div className="space-y-2 border-t border-card-border/50 pt-5 mt-auto flex flex-col gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selectedClient.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-forest hover:bg-emerald-base text-white text-[10px] font-extrabold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Ir (Navegar)</span>
                  </a>
                  <Link
                    href={`/dashboard/contacts?select=${selectedClient.id}`}
                    className="w-full py-2.5 rounded-xl border border-card-border hover:border-emerald-500/25 bg-background hover:bg-emerald-500/5 text-[10px] font-extrabold uppercase tracking-widest text-emerald-base flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>Open CRM Drawer</span>
                    <span>→</span>
                  </Link>
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-20 space-y-4 my-auto">
                <Compass className="w-8 h-8 text-foreground/25 mx-auto" />
                <div>
                  <p className="text-xs text-foreground/40 font-semibold">
                    Radar Node Empty
                  </p>
                  <p className="text-[9px] text-foreground/30 font-medium max-w-[150px] mx-auto mt-1 leading-normal">
                    Select any coordinate node on the map grid to pull botanical
                    data, contact phone numbers, and job histories.
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
