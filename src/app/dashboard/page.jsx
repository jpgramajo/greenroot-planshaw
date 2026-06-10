"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { motion } from "framer-motion";
import {
  Users,
  Calendar,
  DollarSign,
  CheckCircle2,
  TrendingUp,
  CloudSun,
  ChevronRight,
  ClipboardList,
  Play,
  Check,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const { currentUser, clients, jobs, transactions, updateJobStatus, notes } =
    useApp();
  const [analyzingWeather, setAnalyzingWeather] = useState(false);
  const [customWeatherCheck, setCustomWeatherCheck] = useState(null);

  if (!currentUser) return null;

  const isAdmin = currentUser.role === "admin";

  // Calculations
  const activeClients = clients.filter((c) => c.status === "active").length;
  const todayStr = new Date().toISOString().split("T")[0];
  const todayJobs = jobs.filter((j) => j.date === todayStr);
  const completedJobsCount = jobs.filter(
    (j) => j.status === "Completed",
  ).length;
  // Total income for current month
  const totalRevenue = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  // Weather Telemetry Mock Actions
  const runWeatherAudit = () => {
    setAnalyzingWeather(true);
    setTimeout(() => {
      setAnalyzingWeather(false);
      setCustomWeatherCheck(
        "Perfect morning window detected. Soils are moderately moist (45%). High wind gusts of 18mph expected after 3:00 PM. Recommend doing high palm pruning early!",
      );
    }, 800);
  };

  // Status Badge Helper
  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-500/10 text-emerald-base border-emerald-500/20";
      case "In Progress":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      default:
        return "bg-foreground/5 text-foreground/60 border-card-border";
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* 1. Header welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="absolute right-[-10%] top-[-40%] w-[40%] h-[180%] bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Vance Operations Center
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-3">
            Welcome Back, {currentUser.name}
          </h1>
          <p className="text-xs text-foreground/50 font-medium max-w-xl">
            GreenDesk is fully active. Today is{" "}
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
            . Check dispatch sheets, weather metrics, and invoice statuses.
          </p>
        </div>

        <div className="flex gap-3 shrink-0 relative z-10">
          <Link
            href="/dashboard/calendar"
            className="px-4 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Open Job Calendar</span>
          </Link>
          {isAdmin && (
            <Link
              href="/dashboard/landing-customizer"
              className="px-4 py-3 rounded-xl text-xs font-bold border border-card-border hover:border-emerald-500/20 bg-background/50 hover:bg-emerald-500/5 transition-all flex items-center gap-2"
            >
              <span>Manage Webpage</span>
              <ExternalLink className="w-4 h-4 text-emerald-base" />
            </Link>
          )}
        </div>
      </motion.div>

      {/* 2. Key Metrics KPIs grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4.5 relative overflow-hidden group hover:border-emerald-500/20 transition-all duration-300">
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-2xl group-hover:scale-105 transition-transform">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
              Active Accounts
            </span>
            <h3 className="text-xl font-extrabold text-foreground tracking-tight mt-0.5">
              {activeClients} Clients
            </h3>
            <p className="text-[10px] text-foreground/40 font-semibold mt-0.5">
              Vetted Estate Residents
            </p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4.5 relative overflow-hidden group hover:border-emerald-500/20 transition-all duration-300">
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-2xl group-hover:scale-105 transition-transform">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
              Scheduled Jobs
            </span>
            <h3 className="text-xl font-extrabold text-foreground tracking-tight mt-0.5">
              {todayJobs.length} Today
            </h3>
            <p className="text-[10px] text-foreground/40 font-semibold mt-0.5">
              {jobs.filter((j) => j.status === "Scheduled").length} Pending in
              Calendar
            </p>
          </div>
        </div>

        {/* Metric 3: Conditional Admin/Crew metric */}
        {isAdmin ? (
          <div className="glass-panel p-6 rounded-3xl flex items-center gap-4.5 relative overflow-hidden group hover:border-emerald-500/20 transition-all duration-300">
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-2xl group-hover:scale-105 transition-transform">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
                Gross Revenue
              </span>
              <h3 className="text-xl font-extrabold text-foreground tracking-tight mt-0.5">
                $
                {totalRevenue.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h3>
              <p className="text-[10px] text-emerald-base font-bold flex items-center gap-0.5 mt-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+12.4% this week</span>
              </p>
            </div>
          </div>
        ) : (
          <div className="glass-panel p-6 rounded-3xl flex items-center gap-4.5 relative overflow-hidden group hover:border-emerald-500/20 transition-all duration-300">
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-2xl group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
                Crew Output
              </span>
              <h3 className="text-xl font-extrabold text-foreground tracking-tight mt-0.5">
                {completedJobsCount} Finished
              </h3>
              <p className="text-[10px] text-foreground/40 font-semibold mt-0.5">
                100% On-Time Meticulous Edge
              </p>
            </div>
          </div>
        )}

        {/* Metric 4: Climate operational advisor card */}
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4.5 relative overflow-hidden group hover:border-emerald-500/20 transition-all duration-300">
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-2xl group-hover:scale-105 transition-transform">
            <CloudSun className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
              Operational Risk
            </span>
            <h3 className="text-xl font-extrabold text-emerald-base tracking-tight mt-0.5">
              Very Low
            </h3>
            <p className="text-[10px] text-foreground/40 font-semibold mt-0.5">
              Optimal mowing climate
            </p>
          </div>
        </div>
      </div>

      {/* 3. Main Dashboard grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Today's Dispatch and Jobs Controller (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-5 h-5 text-emerald-base" />
                <h2 className="text-base font-extrabold text-foreground tracking-tight font-sans">
                  Today's Active Dispatch Sheet
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-foreground/[0.03] border border-card-border text-[9px] font-bold text-foreground/50">
                {todayJobs.length} Assigned Jobs
              </span>
            </div>

            {/* Jobs List table */}
            {todayJobs.length === 0 ? (
              <div className="text-center py-10 space-y-2">
                <p className="text-xs text-foreground/45 font-semibold">
                  No landscaping jobs scheduled for today.
                </p>
                <Link
                  href="/dashboard/calendar"
                  className="text-[10px] text-emerald-base font-bold uppercase tracking-wider hover:underline"
                >
                  Schedule new job in Calendar →
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-semibold">
                  <thead>
                    <tr className="border-b border-card-border/80 text-[10px] text-foreground/40 uppercase tracking-wider">
                      <th className="pb-4 font-extrabold">Client / Location</th>
                      <th className="pb-4 font-extrabold">Task Service</th>
                      <th className="pb-4 font-extrabold">Crew Assigned</th>
                      <th className="pb-4 font-extrabold">Status Badge</th>
                      <th className="pb-4 text-right font-extrabold">
                        Action Controller
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border/40">
                    {todayJobs.map((job) => (
                      <tr
                        key={job.id}
                        className="group hover:bg-foreground/[0.01]"
                      >
                        <td className="py-4">
                          <div className="font-bold text-foreground leading-snug">
                            {job.clientName}
                          </div>
                          <div className="text-[10px] text-foreground/40 font-medium mt-0.5 leading-snug">
                            {
                              clients.find((c) => c.id === job.clientId)
                                ?.address
                            }
                          </div>
                        </td>
                        <td className="py-4">
                          <span className="font-bold text-foreground">
                            {job.serviceType}
                          </span>
                          <span className="block text-[10px] text-foreground/40 font-bold uppercase mt-0.5 tracking-wider">
                            ${job.price} base price
                          </span>
                        </td>
                        <td className="py-4 font-medium text-foreground/70">
                          {job.assignedCrew}
                        </td>
                        <td className="py-4">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-[9px] font-bold border ${getStatusColor(job.status)}`}
                          >
                            {job.status}
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          {job.status === "Scheduled" && (
                            <button
                              onClick={() =>
                                updateJobStatus(job.id, "In Progress")
                              }
                              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 ml-auto border border-amber-600/10 cursor-pointer"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>Start Job</span>
                            </button>
                          )}
                          {job.status === "In Progress" && (
                            <button
                              onClick={() =>
                                updateJobStatus(job.id, "Completed")
                              }
                              className="px-3 py-1.5 rounded-lg bg-emerald-base hover:bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 ml-auto border border-emerald-600/10 cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Complete</span>
                            </button>
                          )}
                          {job.status === "Completed" && (
                            <span className="text-[10px] text-emerald-base font-extrabold uppercase tracking-widest flex items-center gap-1 justify-end">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Archived</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Operations Memos board & Team logs (1/3 width) */}
        <div className="space-y-6">
          {/* Notes and Memos Panel */}
          <div className="glass-panel p-6 rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-5 h-5 text-emerald-base" />
                <h2 className="text-base font-extrabold text-foreground tracking-tight font-sans">
                  Operations Bulletin
                </h2>
              </div>
              <Link
                href="/dashboard/notes"
                className="text-[10px] text-emerald-base font-bold uppercase tracking-wider hover:underline flex items-center gap-0.5"
              >
                <span>View Board</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-4">
              {notes.slice(0, 3).map((note) => (
                <div
                  key={note.id}
                  className="p-4 bg-foreground/[0.01] hover:bg-emerald-500/[0.02] border border-card-border/80 hover:border-emerald-500/10 rounded-2xl transition-all space-y-3"
                >
                  <div className="flex justify-between items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[8px] font-extrabold uppercase tracking-widest border ${
                        note.priority === "urgent"
                          ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                          : note.priority === "high"
                            ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                            : "bg-emerald-500/10 text-emerald-base border-emerald-500/20"
                      }`}
                    >
                      {note.priority}
                    </span>
                    <span className="text-[9px] text-foreground/35 font-bold uppercase">
                      {note.category}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-foreground tracking-tight line-clamp-1">
                      {note.title}
                    </h4>
                    <p className="text-[10px] text-foreground/50 font-medium leading-relaxed mt-1 line-clamp-2">
                      {note.content}
                    </p>
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-foreground/35 font-bold uppercase pt-1 border-t border-card-border/40">
                    <span>By {note.author}</span>
                    <span>{note.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats Sidebar Box: Weather telemetry widgets */}
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden bg-forest text-sidebar-text shadow-xl">
            <div className="absolute right-[-10%] top-[-10%] w-[50%] h-[50%] bg-emerald-500/20 rounded-full blur-[40px] pointer-events-none" />

            <div className="space-y-4 relative z-10">
              <h3 className="font-serif font-extrabold text-sm text-white tracking-tight">
                Vance Premium Equipment Fleet
              </h3>
              <p className="text-[10px] text-sidebar-text/75 leading-relaxed font-semibold">
                Fleet status is tracked under equipment tags in notes. Report
                slip-gear ratios immediately.
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>Ford F-250 Rig #1</span>
                  <span className="text-emerald-base font-extrabold">
                    IN SERVICE
                  </span>
                </div>
                <div className="w-full bg-emerald-950/60 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-emerald-base h-full rounded-full w-[100%]" />
                </div>

                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>Walker Mower Rig #3</span>
                  <span className="text-amber-500 font-extrabold">
                    GEAR SLIP - SLOW WORK
                  </span>
                </div>
                <div className="w-full bg-emerald-950/60 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full w-[70%]" />
                </div>

                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>Exmark Lazer Z Zero-Turn #4</span>
                  <span className="text-emerald-base font-extrabold">
                    IN SERVICE
                  </span>
                </div>
                <div className="w-full bg-emerald-950/60 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-emerald-base h-full rounded-full w-[100%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
