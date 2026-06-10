"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "@/components/Modal";
import {
  Plus,
  Search,
  AlertTriangle,
  Trash2,
  Calendar,
  User,
  Tag,
  BookOpen,
} from "lucide-react";

export default function NotesPage() {
  const { notes, addNote, deleteNote, currentUser } = useApp();
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form states for creating notes
  const [formTitle, setFormTitle] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formCategory, setFormCategory] = useState("Operations");
  const [formPriority, setFormPriority] = useState("medium");
  const [formError, setFormError] = useState("");

  if (!currentUser) return null;

  // Filters application
  const filteredNotes = notes.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.author.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || n.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Submit note creation
  const handleNoteSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!formTitle || !formContent) {
      setFormError("Title and content are required.");
      return;
    }

    addNote({
      title: formTitle,
      content: formContent,
      category: formCategory,
      author: currentUser.name,
      priority: formPriority,
    });

    setIsAddModalOpen(false);
    setFormTitle("");
    setFormContent("");
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "urgent":
        return "bg-rose-500/10 text-rose-600 border-rose-500/20";
      case "high":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      default:
        return "bg-emerald-500/10 text-emerald-base border-emerald-500/20";
    }
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case "Safety":
        return "text-rose-500 bg-rose-500/5";
      case "Equipment":
        return "text-amber-500 bg-amber-500/5";
      case "Urgent":
        return "text-purple-500 bg-purple-500/5";
      default:
        return "text-emerald-base bg-emerald-500/5";
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* 1. Header and Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Crews Bulletin
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-2.5">
            Team Notes & Memos
          </h1>
          <p className="text-xs text-foreground/50 font-medium">
            Post operations logs, safety briefs, mechanical alerts, and
            scheduling details.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Publish Note Memo</span>
        </button>
      </div>

      {/* 2. Search and Categories Filter Row */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center shrink-0">
        {/* Search */}
        <div className="relative max-w-sm flex-1">
          <Search className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search team notes by content..."
            className="w-full pl-10 pr-4 py-2.5 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border hover:border-emerald-500/20 focus:border-emerald-base focus:bg-background/80 outline-none transition-all placeholder:text-foreground/35"
          />
        </div>

        {/* Categories toggler */}
        <div className="flex flex-wrap gap-2">
          {["all", "Operations", "Safety", "Equipment", "Urgent"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border transition-all cursor-pointer ${
                categoryFilter === cat
                  ? "bg-emerald-500/10 border-emerald-base text-emerald-base shadow-sm"
                  : "bg-background border-card-border text-foreground/45 hover:text-foreground hover:bg-foreground/[0.02]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Notes Masonry-style Grid */}
      {filteredNotes.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-3xl space-y-4 max-w-md mx-auto">
          <BookOpen className="w-8 h-8 text-foreground/25 mx-auto" />
          <div>
            <p className="text-xs text-foreground/40 font-semibold">
              No notes match your filter criteria.
            </p>
            <p className="text-[9px] text-foreground/30 font-medium max-w-[180px] mx-auto mt-1 leading-normal">
              Click 'Publish Note Memo' to add a safety bulletin or equipment
              slip warning.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredNotes.map((note) => (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                key={note.id}
                className="glass-panel p-6 rounded-3xl flex flex-col justify-between space-y-6 group relative"
              >
                {/* Header indicators */}
                <div className="flex justify-between items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest border ${getPriorityStyle(note.priority)}`}
                  >
                    {note.priority}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider ${getCategoryColor(note.category)}`}
                  >
                    <Tag className="w-3 h-3" />
                    <span>{note.category}</span>
                  </span>
                </div>

                {/* Content body */}
                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold text-foreground tracking-tight leading-snug">
                    {note.title}
                  </h3>
                  <p className="text-[10px] text-foreground/60 leading-relaxed font-medium">
                    {note.content}
                  </p>
                </div>

                {/* Footer metadata */}
                <div className="flex justify-between items-center text-[9px] text-foreground/35 font-bold uppercase pt-4 border-t border-card-border/40">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-emerald-base" />
                    <span>By {note.author}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-base" />
                    <span>{note.date}</span>
                  </span>
                </div>

                {/* Purge trigger button (Admin only or note author check) */}
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Are you sure you want to delete this bulletin note?",
                      )
                    ) {
                      deleteNote(note.id);
                    }
                  }}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-foreground/20 hover:text-rose-500 hover:bg-rose-500/5 hover:border-rose-500/10 border border-transparent transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* 4. Memo Creation Dialog Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Publish Team Operations Bulletin"
      >
        <form onSubmit={handleNoteSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Bulletin Title
            </label>
            <input
              required
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g. Rig #3 Lawnmower Blade Maintenance"
              className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Category selection */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Operations Category
              </label>
              <select
                required
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all cursor-pointer"
              >
                <option value="Operations">Operations (General Memo)</option>
                <option value="Safety">Safety Guidelines</option>
                <option value="Equipment">Equipment Fleet Logs</option>
                <option value="Urgent">Urgent Warning</option>
              </select>
            </div>
            {/* Priority selection */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Urgency Priority
              </label>
              <select
                required
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all cursor-pointer"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Memo Message Content
            </label>
            <textarea
              required
              value={formContent}
              onChange={(e) => setFormContent(e.target.value)}
              rows={4}
              placeholder="Post specialized details here. Ensure crews are briefed before dispatch..."
              className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <span>Publish Memo to Board</span>
          </button>
        </form>
      </Modal>
    </div>
  );
}
