"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  Bell,
  Search,
  Menu,
  Users,
  Calendar,
  FileText,
  X,
  CheckCircle2,
  Clock,
} from "lucide-react";

export default function DashboardHeader({ onToggleSidebar }) {
  const { currentUser, jobs, clients, notes } = useApp();
  const router = useRouter();
  const [greeting, setGreeting] = useState("Good morning");
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const containerRef = useRef(null);
  const bellRef = useRef(null);

  useEffect(() => {
    const hours = new Date().getHours();
    if (hours >= 18) {
      setGreeting("Good evening");
    } else if (hours >= 12) {
      setGreeting("Good afternoon");
    } else {
      setGreeting("Good morning");
    }
  }, []);

  // Handle outside clicks to collapse search dropdown & notifications panel
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Filter pending or active jobs for operations list
  const pendingJobs = jobs.filter((j) => j.status !== "Completed");

  // Real-time operations filtering
  const cleanQuery = searchQuery.toLowerCase().trim();
  const matchedClients = cleanQuery
    ? clients
        .filter(
          (c) =>
            c.name.toLowerCase().includes(cleanQuery) ||
            c.address.toLowerCase().includes(cleanQuery),
        )
        .slice(0, 3)
    : [];

  const matchedJobs = cleanQuery
    ? jobs
        .filter(
          (j) =>
            j.serviceType.toLowerCase().includes(cleanQuery) ||
            j.clientName.toLowerCase().includes(cleanQuery),
        )
        .slice(0, 3)
    : [];

  const matchedNotes = cleanQuery
    ? notes
        .filter(
          (n) =>
            n.title.toLowerCase().includes(cleanQuery) ||
            n.content.toLowerCase().includes(cleanQuery),
        )
        .slice(0, 3)
    : [];

  const hasResults =
    matchedClients.length > 0 ||
    matchedJobs.length > 0 ||
    matchedNotes.length > 0;

  const navigateToResult = (path) => {
    setSearchQuery("");
    setShowDropdown(false);
    setShowNotifications(false);
    router.push(path);
  };

  return (
    <header className="w-full flex items-center justify-between px-4 md:px-8 py-5 border-b border-card-border/60 bg-card-bg backdrop-blur-md relative z-20 shrink-0">
      {/* Left side: Greeting */}
      <div className="flex items-center gap-3 md:gap-6">
        <button
          onClick={onToggleSidebar}
          className="p-2.5 rounded-xl bg-foreground/[0.02] hover:bg-emerald-500/5 border border-card-border hover:border-emerald-500/20 text-foreground/75 hover:text-emerald-base transition-all duration-300 shadow-sm lg:hidden cursor-pointer shrink-0"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>
        <div>
          <h2 className="text-base md:text-xl font-extrabold text-foreground tracking-tight leading-tight">
            {greeting},{" "}
            <span className="text-emerald-base font-semibold">
              {currentUser?.name.split(" ")[0]}
            </span>
          </h2>
          <p className="text-xs text-foreground/50 font-semibold mt-0.5">
            Operational status:{" "}
            <span className="text-emerald-base font-bold">Online</span>
          </p>
        </div>
      </div>

      {/* Right side: Search bar & notifications */}
      <div className="flex items-center gap-2 md:gap-4 shrink-0">
        {/* Quick Search */}
        <div
          ref={containerRef}
          className="relative hidden md:block w-72"
          id="global-search-container"
        >
          <Search className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Search operations..."
            className="w-full pl-10 pr-8 py-2 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border hover:border-emerald-500/20 focus:border-emerald-base focus:bg-background/85 outline-none transition-all duration-300 placeholder:text-foreground/35"
          />

          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery("");
                setShowDropdown(false);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-foreground/35 hover:text-foreground p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Premium dropdown search results */}
          {showDropdown && searchQuery && (
            <div className="absolute top-full mt-2.5 right-0 w-80 bg-background/95 backdrop-blur-md border border-card-border/80 rounded-2xl shadow-2xl p-4 space-y-4 z-50 max-h-[360px] overflow-y-auto">
              {!hasResults ? (
                <div className="text-center py-6 text-foreground/45 text-[11px] font-semibold">
                  No records match "{searchQuery}"
                </div>
              ) : (
                <div className="space-y-4 text-left">
                  {/* Clients list */}
                  {matchedClients.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-[9px] text-emerald-base font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>Clients CRM</span>
                      </h4>
                      <div className="space-y-1">
                        {matchedClients.map((client) => (
                          <button
                            key={client.id}
                            onClick={() =>
                              navigateToResult(
                                `/dashboard/contacts?select=${client.id}`,
                              )
                            }
                            className="w-full text-left p-2 rounded-xl hover:bg-emerald-500/5 hover:text-emerald-base border border-transparent hover:border-emerald-500/10 text-xs font-bold text-foreground leading-snug transition-all flex flex-col"
                          >
                            <span>{client.name}</span>
                            <span className="text-[9px] text-foreground/40 font-medium truncate mt-0.5">
                              {client.address}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Jobs list */}
                  {matchedJobs.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-[9px] text-amber-500 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Jobs Calendar</span>
                      </h4>
                      <div className="space-y-1">
                        {matchedJobs.map((job) => (
                          <button
                            key={job.id}
                            onClick={() =>
                              navigateToResult("/dashboard/calendar")
                            }
                            className="w-full text-left p-2 rounded-xl hover:bg-amber-500/5 hover:text-amber-600 border border-transparent hover:border-amber-500/10 text-xs font-bold text-foreground leading-snug transition-all flex flex-col"
                          >
                            <span>{job.serviceType}</span>
                            <span className="text-[9px] text-foreground/40 font-medium mt-0.5">
                              For {job.clientName} on {job.date}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Notes list */}
                  {matchedNotes.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-[9px] text-rose-500 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        <span>Team Notes</span>
                      </h4>
                      <div className="space-y-1">
                        {matchedNotes.map((note) => (
                          <button
                            key={note.id}
                            onClick={() => navigateToResult("/dashboard/notes")}
                            className="w-full text-left p-2 rounded-xl hover:bg-rose-500/5 hover:text-rose-600 border border-transparent hover:border-rose-500/10 text-xs font-bold text-foreground leading-snug transition-all flex flex-col"
                          >
                            <span>{note.title}</span>
                            <span className="text-[9px] text-foreground/40 font-medium truncate mt-0.5">
                              {note.content}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications Button */}
        <div ref={bellRef} className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2.5 rounded-xl bg-foreground/[0.02] hover:bg-emerald-500/5 border hover:border-emerald-500/20 text-foreground/75 hover:text-emerald-base transition-all duration-300 relative shadow-sm cursor-pointer ${
              showNotifications
                ? "border-emerald-base bg-emerald-500/5 text-emerald-base"
                : "border-card-border"
            }`}
            title="Operational Dispatches Alert"
          >
            <Bell className="w-4.5 h-4.5" />
            {pendingJobs.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 border border-background pulse-dot" />
            )}
          </button>

          {/* Premium Notifications absolute panel */}
          {showNotifications && (
            <div className="absolute top-full mt-2.5 right-0 w-80 bg-background/95 backdrop-blur-md border border-card-border/80 rounded-2xl shadow-2xl p-4 space-y-4.5 z-50 max-h-[380px] overflow-y-auto text-left">
              <div className="flex justify-between items-center border-b border-card-border pb-2.5">
                <span className="text-xs font-extrabold text-foreground tracking-tight flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-emerald-base" />
                  <span>Pending Operations</span>
                </span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-[8px] font-extrabold uppercase tracking-widest text-emerald-base">
                  {pendingJobs.length} active
                </span>
              </div>

              {pendingJobs.length === 0 ? (
                <div className="text-center py-8 space-y-2">
                  <CheckCircle2 className="w-7 h-7 text-emerald-base mx-auto" />
                  <p className="text-xs text-foreground/45 font-bold">
                    All Jobs Completed!
                  </p>
                  <p className="text-[9px] text-foreground/30 font-medium max-w-[180px] mx-auto leading-normal">
                    Field crews have closed out all scheduled dispatches for
                    today.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {pendingJobs.map((job) => (
                    <div
                      key={job.id}
                      className="p-3 bg-foreground/[0.01] hover:bg-emerald-500/[0.02] border border-card-border rounded-xl transition-all space-y-2"
                    >
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-bold text-xs text-foreground tracking-tight line-clamp-1">
                          {job.serviceType}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase border shrink-0 ${
                            job.status === "In Progress"
                              ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                              : "bg-foreground/5 text-foreground/45 border-card-border"
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>
                      <div className="text-[10px] text-foreground/50 font-semibold space-y-1">
                        <p className="leading-snug">Client: {job.clientName}</p>
                        <p className="flex items-center gap-1 text-[9px] text-foreground/35 font-bold uppercase">
                          <Clock className="w-3 h-3 text-emerald-base" />
                          <span>
                            {job.date} at {job.time}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={() => navigateToResult("/dashboard/calendar")}
                    className="w-full py-2.5 rounded-xl border border-card-border hover:border-emerald-500/25 bg-background hover:bg-emerald-500/5 text-[9px] font-extrabold uppercase tracking-widest text-emerald-base text-center transition-all cursor-pointer"
                  >
                    Open Dispatch Calendar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
