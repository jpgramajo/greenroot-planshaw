"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import Modal from "@/components/Modal";
import {
  Calendar as CalendarIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  DollarSign,
  User,
  CheckCircle,
  Play,
  Briefcase,
  AlertCircle,
} from "lucide-react";

export default function CalendarPage() {
  const { clients, jobs, addJob, updateJobStatus, currentUser } = useApp();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form states for scheduling
  const [formClientId, setFormClientId] = useState("");
  const [formDate, setFormDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [formTime, setFormTime] = useState("08:00 AM");
  const [formService, setFormService] = useState("Premium Mow & Edge");
  const [formPrice, setFormPrice] = useState("150.00");
  const [formCrew, setFormCrew] = useState("Carlos Ortega");
  const [formNotes, setFormNotes] = useState("");
  const [formError, setFormError] = useState("");

  // Setup monthly dates grid
  // Focus calendar on May 2026 (based on system time)
  const currentMonth = 4; // May (0-indexed)
  const currentYear = 2026;
  const monthName = "May 2026";

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay(); // 0 is Sunday, etc.
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const startDayOffset = getFirstDayOfMonth(currentMonth, currentYear);

  // Arrays representing the grid days
  const calendarDays = [];
  // Fill offset days from previous month
  const prevMonthDays = getDaysInMonth(currentMonth - 1, currentYear);
  for (let i = startDayOffset - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    calendarDays.push({
      dateStr: `2026-04-${day.toString().padStart(2, "0")}`,
      dayNum: day,
      isCurrentMonth: false,
    });
  }

  // Fill current month days
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push({
      dateStr: `2026-05-${i.toString().padStart(2, "0")}`,
      dayNum: i,
      isCurrentMonth: true,
    });
  }

  // Get jobs corresponding to a date
  const getJobsForDate = (dateStr) => {
    return jobs.filter((j) => j.date === dateStr);
  };

  const selectedDateJobs = jobs.filter((j) => j.date === selectedDate);

  // Handle scheduling submission
  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!formClientId) {
      setFormError("Please select a client from the registry.");
      return;
    }

    const client = clients.find((c) => c.id === formClientId);
    if (!client) return;

    addJob({
      clientId: formClientId,
      clientName: client.name,
      date: formDate,
      time: formTime,
      serviceType: formService,
      price: parseFloat(formPrice) || 0,
      assignedCrew: formCrew,
      status: "Scheduled",
      notes: formNotes,
    });

    // Reset Form & Close Modal
    setIsAddModalOpen(false);
    setFormClientId("");
    setFormNotes("");
  };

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
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Scheduling Operations
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-2.5">
            Operational Calendar
          </h1>
          <p className="text-xs text-foreground/50 font-medium">
            Plan landscaping cycles, dispatch crews, and track active project
            states.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule New Job</span>
        </button>
      </div>

      {/* 2. Main Split Content Calendar Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Calendar Grid Box (2/3 width) */}
        <div className="xl:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-foreground font-sans tracking-tight flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-emerald-base" />
              <span>{monthName}</span>
            </h2>
            <div className="flex gap-2 text-foreground/50">
              <button className="p-1.5 rounded-lg border border-card-border bg-foreground/[0.01] hover:bg-emerald-500/5 transition-all">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="p-1.5 rounded-lg border border-card-border bg-foreground/[0.01] hover:bg-emerald-500/5 transition-all">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Labels Header */}
          <div className="grid grid-cols-7 gap-2.5 text-center text-[10px] text-foreground/45 font-bold uppercase tracking-wider pb-3 border-b border-card-border/80">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          {/* Monthly Days Cells Grid */}
          <div className="grid grid-cols-7 gap-2.5">
            {calendarDays.map((day, idx) => {
              const dateJobs = getJobsForDate(day.dateStr);
              const isSelected = selectedDate === day.dateStr;
              const hasJobs = dateJobs.length > 0;
              const isToday =
                new Date().toISOString().split("T")[0] === day.dateStr;

              return (
                <button
                  key={`${day.dateStr}-${idx}`}
                  onClick={() => setSelectedDate(day.dateStr)}
                  className={`min-h-24 p-2 rounded-2xl border text-left flex flex-col justify-between transition-all group relative cursor-pointer ${
                    isSelected
                      ? "bg-emerald-500/10 border-emerald-base shadow-sm"
                      : isToday
                        ? "bg-emerald-500/5 border-emerald-500/35 hover:bg-emerald-500/10"
                        : day.isCurrentMonth
                          ? "bg-background border-card-border hover:bg-emerald-500/5 hover:border-emerald-500/20"
                          : "bg-foreground/[0.02] border-transparent text-foreground/30 opacity-60"
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span
                      className={`text-[11px] font-bold ${
                        isToday
                          ? "text-emerald-base font-extrabold w-5 h-5 flex items-center justify-center rounded-full bg-emerald-500/10"
                          : "text-foreground"
                      }`}
                    >
                      {day.dayNum}
                    </span>

                    {hasJobs && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-base pulse-dot" />
                    )}
                  </div>

                  {/* Jobs preview inside cells (if space permits) */}
                  <div className="space-y-1 w-full mt-2 overflow-hidden select-none">
                    {dateJobs.slice(0, 2).map((job) => (
                      <div
                        key={job.id}
                        className={`px-1.5 py-0.5 rounded text-[8px] font-bold truncate ${
                          job.status === "Completed"
                            ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                            : job.status === "In Progress"
                              ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                              : "bg-foreground/5 text-foreground/60"
                        }`}
                      >
                        {job.serviceType.split(" ").slice(0, 2).join(" ")}
                      </div>
                    ))}
                    {dateJobs.length > 2 && (
                      <div className="text-[7px] text-foreground/35 font-extrabold uppercase tracking-widest text-right pr-0.5">
                        +{dateJobs.length - 2} More
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day details sidebar panel (1/3 width) */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl space-y-6">
            <div>
              <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
                Selected Date Dispatch
              </span>
              <h3 className="text-base font-extrabold text-foreground font-sans tracking-tight mt-1">
                {new Date(selectedDate + "T00:00:00").toLocaleDateString(
                  "en-US",
                  { weekday: "long", month: "long", day: "numeric" },
                )}
              </h3>
            </div>

            {selectedDateJobs.length === 0 ? (
              <div className="text-center py-12 bg-foreground/[0.01] border border-dashed border-card-border rounded-2xl space-y-4">
                <AlertCircle className="w-7 h-7 text-foreground/25 mx-auto" />
                <div>
                  <p className="text-xs text-foreground/40 font-semibold">
                    No jobs booked for this date.
                  </p>
                  <p className="text-[10px] text-foreground/30 font-medium max-w-[160px] mx-auto mt-1 leading-normal">
                    Perfect slot to schedule commercial mow routes or chemical
                    spray cycles.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl text-[10px] font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/15 shadow-sm transition-all"
                >
                  Schedule Now
                </button>
              </div>
            ) : (
              <div className="space-y-4.5">
                {selectedDateJobs.map((job) => (
                  <div
                    key={job.id}
                    className="p-5 bg-background border border-card-border/80 hover:border-emerald-500/25 rounded-2xl shadow-sm transition-all space-y-4"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="text-xs font-extrabold text-foreground leading-snug">
                          {job.clientName}
                        </h4>
                        <span className="inline-block text-[9px] text-foreground/40 font-bold uppercase mt-0.5 tracking-wider">
                          ${job.price} base price
                        </span>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[8.5px] font-extrabold border ${getStatusColor(job.status)}`}
                      >
                        {job.status}
                      </span>
                    </div>

                    <div className="space-y-2 text-[10px] font-medium text-foreground/60 border-t border-card-border/50 pt-3">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-emerald-base shrink-0" />
                        <span>{job.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-3.5 h-3.5 text-emerald-base shrink-0" />
                        <span>{job.serviceType}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-emerald-base shrink-0" />
                        <span>Crew Assigned: {job.assignedCrew}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-emerald-base shrink-0" />
                        <span className="truncate">
                          {clients.find((c) => c.id === job.clientId)?.address}
                        </span>
                      </div>
                    </div>

                    {job.notes && (
                      <div className="p-3 bg-foreground/[0.01] border border-card-border rounded-xl text-[9px] font-semibold leading-relaxed text-foreground/50">
                        <span className="font-extrabold text-[8px] uppercase tracking-wider block text-foreground/40 mb-0.5">
                          Job Instructions:
                        </span>
                        {job.notes}
                      </div>
                    )}

                    {/* Controls */}
                    <div className="flex justify-end gap-2 border-t border-card-border/50 pt-3">
                      {job.status === "Scheduled" && (
                        <button
                          onClick={() => updateJobStatus(job.id, "In Progress")}
                          className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[9px] font-extrabold uppercase tracking-widest flex items-center gap-1.5 shadow-sm border border-amber-600/10 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Start Job</span>
                        </button>
                      )}
                      {job.status === "In Progress" && (
                        <button
                          onClick={() => updateJobStatus(job.id, "Completed")}
                          className="px-3.5 py-2 rounded-xl bg-emerald-base hover:bg-emerald-600 text-white text-[9px] font-extrabold uppercase tracking-widest flex items-center gap-1.5 shadow-sm border border-emerald-600/10 cursor-pointer"
                        >
                          <CheckCircle className="w-3 h-3" />
                          <span>Complete Job</span>
                        </button>
                      )}
                      {job.status === "Completed" && (
                        <div className="text-[10px] text-emerald-base font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4" />
                          <span>Job Completed</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Job Scheduling Dialog Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Luxury Landscaping Job"
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Client select */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Associate Client Registry
            </label>
            <select
              required
              value={formClientId}
              onChange={(e) => setFormClientId(e.target.value)}
              className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all cursor-pointer"
            >
              <option value="">-- Choose Client --</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - {c.address.split(",")[0]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Date */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Target Date
              </label>
              <input
                required
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>
            {/* Time */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Dispatch Time
              </label>
              <input
                required
                type="text"
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
                placeholder="e.g. 08:30 AM"
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Service Selection */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Operations Task
              </label>
              <select
                required
                value={formService}
                onChange={(e) => setFormService(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all cursor-pointer"
              >
                <option value="Premium Mow & Edge">Premium Mow & Edge</option>
                <option value="Palm Tree Pruning & Feeding">
                  Palm Tree Pruning & Feeding
                </option>
                <option value="Zen Garden Restoration">
                  Zen Garden Restoration
                </option>
                <option value="Architectural Lighting Install">
                  Architectural Lighting Install
                </option>
                <option value="Sod Installation & Soil Care">
                  Sod Installation & Soil Care
                </option>
                <option value="Mulching & Bed Design">
                  Mulching & Bed Design
                </option>
              </select>
            </div>
            {/* Price */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Billing Rate ($)
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="number"
                  step="0.01"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Assigned Crew */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Assign Dispatch Crew
            </label>
            <select
              required
              value={formCrew}
              onChange={(e) => setFormCrew(e.target.value)}
              className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all cursor-pointer"
            >
              <option value="Carlos Ortega">Carlos Ortega (Field Lead)</option>
              <option value="Jared Vance">Jared Vance (Director)</option>
              <option value="Carlos & Jared Crew">
                Carlos & Jared Crew (Full Unit)
              </option>
            </select>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Specialized Dispatch Instructions
            </label>
            <textarea
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              rows={3}
              placeholder="e.g. Ensure pool cover is closed. Rake paths after sod laying..."
              className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <span>Book and Dispatch Job</span>
          </button>
        </form>
      </Modal>
    </div>
  );
}
