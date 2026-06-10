"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import Modal from "@/components/Modal";
import {
  DollarSign,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  LayoutDashboard,
  Layers,
  Fuel,
  Flower2,
  Wrench,
  UserCheck,
  Edit2,
} from "lucide-react";
import Link from "next/link";

export default function AccountingPage() {
  const { currentUser, transactions, addTransaction, updateTransaction } =
    useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  // Ledger form states (Add)
  const [formType, setFormType] = useState("income");
  const [formAmount, setFormAmount] = useState("");
  const [formCategory, setFormCategory] = useState("Client Payment");
  const [formDate, setFormDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [formDesc, setFormDesc] = useState("");
  const [formError, setFormError] = useState("");

  // Ledger form states (Edit)
  const [editType, setEditType] = useState("income");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("Client Payment");
  const [editDate, setEditDate] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editError, setEditError] = useState("");

  const openEditModal = (tx) => {
    setSelectedTx(tx);
    setEditType(tx.type);
    setEditAmount(tx.amount.toString());
    setEditCategory(tx.category);
    setEditDate(tx.date);
    setEditDesc(tx.description);
    setEditError("");
    setIsEditModalOpen(true);
  };

  const handleLedgerEdit = async (e) => {
    e.preventDefault();
    setEditError("");

    if (!selectedTx) return;

    const amountNum = parseFloat(editAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setEditError("Please enter a valid numeric transactional amount.");
      return;
    }

    try {
      await updateTransaction(selectedTx.id, {
        type: editType,
        amount: amountNum,
        date: editDate,
        category: editCategory,
        description:
          editDesc ||
          `${editType === "income" ? "Client Payment" : "Operational expense"} updated manually`,
      });

      setIsEditModalOpen(false);
      setSelectedTx(null);
    } catch (err) {
      setEditError(err.message || "Failed to update transaction.");
    }
  };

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
            Executive Ledger Restrict
          </h2>
          <p className="text-xs text-foreground/50 leading-relaxed font-semibold">
            Your authorization credential key (Field Lead) does not possess
            permission scopes to access the financial ledger. Please contact
            Director Jared Vance for corporate balance inquiries.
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

  // Ledger calculations
  const incomes = transactions.filter((t) => t.type === "income");
  const expenses = transactions.filter((t) => t.type === "expense");

  const totalInflow = incomes.reduce((sum, t) => sum + t.amount, 0);
  const totalOutflow = expenses.reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalInflow - totalOutflow;

  // Expense distribution by categories
  const expenseCategories = {
    Fuel: 0,
    "Plants & Mulch": 0,
    "Equipment Repair": 0,
    Labor: 0,
    Marketing: 0,
    Other: 0,
  };

  expenses.forEach((t) => {
    if (expenseCategories[t.category] !== undefined) {
      expenseCategories[t.category] += t.amount;
    } else {
      expenseCategories["Other"] += t.amount;
    }
  });

  const activeCategories = Object.entries(expenseCategories).filter(
    ([_, val]) => val > 0,
  );

  // Colors mapping for SVG Chart
  const categoryColors = {
    Fuel: "fill-amber-500 text-amber-500 bg-amber-500/10 border-amber-500/20",
    "Plants & Mulch":
      "fill-emerald-500 text-emerald-base bg-emerald-500/10 border-emerald-500/20",
    "Equipment Repair":
      "fill-rose-500 text-rose-500 bg-rose-500/10 border-rose-500/20",
    Labor: "fill-blue-500 text-blue-500 bg-blue-500/10 border-blue-500/20",
    Marketing:
      "fill-purple-500 text-purple-500 bg-purple-500/10 border-purple-500/20",
    Other: "fill-slate-400 text-slate-400 bg-slate-400/10 border-slate-400/20",
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case "Fuel":
        return Fuel;
      case "Plants & Mulch":
        return Flower2;
      case "Equipment Repair":
        return Wrench;
      case "Labor":
        return UserCheck;
      default:
        return Layers;
    }
  };

  // Submit new ledger item
  const handleLedgerSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    const amountNum = parseFloat(formAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setFormError("Please enter a valid numeric transactional amount.");
      return;
    }

    addTransaction({
      type: formType,
      amount: amountNum,
      date: formDate,
      category: formCategory,
      description:
        formDesc ||
        `${formType === "income" ? "Client Payment" : "Operational expense"} logged manually`,
    });

    setIsAddModalOpen(false);
    setFormAmount("");
    setFormDesc("");
  };

  return (
    <div className="space-y-8 pb-10">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[9px] font-bold text-emerald-base uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Corporate Bookkeeping
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-foreground tracking-tight mt-2.5">
            Ledger Financials
          </h1>
          <p className="text-xs text-foreground/50 font-medium">
            Manage corporate margins, record double-entry operational expenses,
            and audit active cash inflows.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-3 rounded-xl text-xs font-bold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Record Transaction</span>
        </button>
      </div>

      {/* 2. Three Balances KPIs Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Metric 1: Net Margin */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute right-[-10%] top-[-10%] w-[35%] h-[70%] bg-emerald-500/5 rounded-full blur-[30px] pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
              Net Profit Margin
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-base text-[8px] font-extrabold uppercase tracking-widest">
              Double-Entry Checked
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground mt-4">
            ${netProfit.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </h2>
          <p className="text-[10px] text-foreground/40 font-semibold mt-1">
            Cash in hand bank balance
          </p>
        </div>

        {/* Metric 2: Total Inflows */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
              Total Inflows
            </span>
            <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-base rounded-lg shadow-sm">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-emerald-base mt-4">
            +$
            {totalInflow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </h2>
          <p className="text-[10px] text-foreground/40 font-semibold mt-1">
            Invoiced jobs and client payments
          </p>
        </div>

        {/* Metric 3: Total Outflows */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-foreground/45 font-bold uppercase tracking-widest">
              Total Outflows
            </span>
            <div className="p-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-lg shadow-sm">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-rose-500 mt-4">
            -$
            {totalOutflow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </h2>
          <p className="text-[10px] text-foreground/40 font-semibold mt-1">
            Fuel, labor, foliage bed purchases
          </p>
        </div>
      </div>

      {/* 3. Splitted Layout: Graph vs Transaction Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Ledger logs list (2/3 width) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
          <div className="flex items-center justify-between border-b border-card-border/60 pb-4">
            <h2 className="text-base font-extrabold text-foreground font-sans tracking-tight">
              Cashflow General Ledger
            </h2>
            <span className="px-2.5 py-1 rounded-full bg-foreground/[0.03] border border-card-border text-[9px] font-bold text-foreground/50">
              {transactions.length} Ledger Records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-card-border/80 text-[10px] text-foreground/40 uppercase tracking-wider">
                  <th className="pb-4 font-extrabold">Transaction Detail</th>
                  <th className="pb-4 font-extrabold">Category Tag</th>
                  <th className="pb-4 font-extrabold">Date</th>
                  <th className="pb-4 text-right font-extrabold">
                    Transactional Amount
                  </th>
                  <th className="pb-4 text-right font-extrabold w-20">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border/40 font-medium">
                {transactions.map((t) => (
                  <tr key={t.id} className="group hover:bg-foreground/[0.01]">
                    <td className="py-4">
                      <div className="font-bold text-foreground leading-snug">
                        {t.description}
                      </div>
                      <div className="text-[9px] text-foreground/35 font-bold uppercase mt-0.5 tracking-wider">
                        TX ID: {t.id}
                      </div>
                    </td>
                    <td className="py-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest border ${
                          categoryColors[t.category] ||
                          "bg-foreground/5 text-foreground/60 border-card-border"
                        }`}
                      >
                        {t.category}
                      </span>
                    </td>
                    <td className="py-4 text-foreground/60 font-semibold">
                      {t.date}
                    </td>
                    <td
                      className={`py-4 text-right font-extrabold text-sm ${
                        t.type === "income"
                          ? "text-emerald-base"
                          : "text-rose-500"
                      }`}
                    >
                      {t.type === "income" ? "+" : "-"}${t.amount.toFixed(2)}
                    </td>
                    <td className="py-4 text-right">
                      <button
                        onClick={() => openEditModal(t)}
                        className="p-1.5 rounded-lg border border-card-border bg-foreground/[0.01] hover:bg-foreground/[0.04] text-foreground/50 hover:text-emerald-base transition-all cursor-pointer inline-flex items-center justify-center"
                        title="Edit Transaction"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Vectorial SVG Expense categories distribution (1/3 width) */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl space-y-6">
            <div>
              <h3 className="text-base font-extrabold text-foreground font-sans tracking-tight">
                Expense Outflow Distribution
              </h3>
              <p className="text-[10px] text-foreground/40 font-semibold mt-1">
                Visualizing operational burn rate by segments
              </p>
            </div>

            {totalOutflow === 0 ? (
              <div className="text-center py-10 text-xs text-foreground/45 font-semibold">
                No expense outflows logged yet this month.
              </div>
            ) : (
              <div className="space-y-6">
                {/* Visual Premium SVG Vectorial Segment bar */}
                <div className="w-full bg-foreground/[0.02] border border-card-border h-6 rounded-xl overflow-hidden flex shadow-inner relative">
                  {activeCategories.map(([cat, val]) => {
                    const percentage = (val / totalOutflow) * 100;
                    const fillClass =
                      categoryColors[cat]?.split(" ")[0] || "fill-slate-400";
                    const colorHex =
                      cat === "Fuel"
                        ? "#f59e0b"
                        : cat === "Plants & Mulch"
                          ? "#10b981"
                          : cat === "Equipment Repair"
                            ? "#f43f5e"
                            : cat === "Labor"
                              ? "#3b82f6"
                              : cat === "Marketing"
                                ? "#a855f7"
                                : "#94a3b8";

                    return (
                      <div
                        key={cat}
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: colorHex,
                        }}
                        className="h-full border-r border-background/20 last:border-0 hover:opacity-90 transition-opacity cursor-pointer relative group/segment"
                        title={`${cat}: $${val.toFixed(2)} (${percentage.toFixed(1)}%)`}
                      />
                    );
                  })}
                </div>

                {/* Categories legends */}
                <div className="space-y-3.5 pt-2">
                  {activeCategories.map(([cat, val]) => {
                    const percentage = (val / totalOutflow) * 100;
                    const styleGroup =
                      categoryColors[cat] ||
                      "bg-foreground/5 text-foreground/60 border-card-border";
                    const CatIcon = getCategoryIcon(cat);

                    return (
                      <div
                        key={cat}
                        className="flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`p-1.5 rounded-lg border ${styleGroup.split(" ").slice(1).join(" ")} text-xs shrink-0`}
                          >
                            <CatIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-foreground">
                              {cat}
                            </h4>
                            <p className="text-[9px] text-foreground/40 font-bold uppercase tracking-wider mt-0.5">
                              {percentage.toFixed(1)}% of outflows
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-extrabold text-foreground tracking-tight">
                          $
                          {val.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. Ledger Transaction Record Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record Financial Transaction"
      >
        <form onSubmit={handleLedgerSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
              <ShieldAlert className="w-4.5 h-4.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Type Toggle switcher */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest block">
              Transactional Type
            </label>
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => {
                  setFormType("income");
                  setFormCategory("Client Payment");
                }}
                className={`py-3.5 rounded-xl border text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  formType === "income"
                    ? "bg-emerald-500/10 border-emerald-base text-emerald-base"
                    : "bg-foreground/[0.01] border-card-border text-foreground/40 hover:text-foreground hover:bg-foreground/[0.03]"
                }`}
              >
                Inflow (Income)
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormType("expense");
                  setFormCategory("Fuel");
                }}
                className={`py-3.5 rounded-xl border text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  formType === "expense"
                    ? "bg-rose-500/10 border-rose-500 text-rose-500"
                    : "bg-foreground/[0.01] border-card-border text-foreground/40 hover:text-foreground hover:bg-foreground/[0.03]"
                }`}
              >
                Outflow (Expense)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Amount */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Amount Rate ($)
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="number"
                  step="0.01"
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-10 pr-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                />
              </div>
            </div>
            {/* Date */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Log Date
              </label>
              <input
                required
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>
          </div>

          {/* Category selection */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Associate Category
            </label>
            {formType === "income" ? (
              <select
                required
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all cursor-pointer"
              >
                <option value="Client Payment">
                  Client Payment (Invoiced Job)
                </option>
                <option value="Other">Other Income</option>
              </select>
            ) : (
              <select
                required
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all cursor-pointer"
              >
                <option value="Fuel">Fuel (Mowers, Truck rigs)</option>
                <option value="Plants & Mulch">
                  Plants & Mulch (Soil raw beds)
                </option>
                <option value="Equipment Repair">Equipment Repair</option>
                <option value="Labor">Labor wages</option>
                <option value="Marketing">Marketing (Publicity banners)</option>
                <option value="Other">Other Operational expense</option>
              </select>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Double-Entry Description Memo
            </label>
            <input
              required
              type="text"
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="e.g. Purchased 40 gallons of regular gas at Wawa Palm Beach"
              className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <span>Record Transaction in Ledger</span>
          </button>
        </form>
      </Modal>

      {/* 5. Ledger Transaction Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedTx(null);
        }}
        title="Edit Financial Transaction"
      >
        <form onSubmit={handleLedgerEdit} className="space-y-4">
          {editError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-2">
              <ShieldAlert className="w-4.5 h-4.5 shrink-0" />
              <span>{editError}</span>
            </div>
          )}

          {/* Type Toggle switcher */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest block">
              Transactional Type
            </label>
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => {
                  setEditType("income");
                  setEditCategory("Client Payment");
                }}
                className={`py-3.5 rounded-xl border text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  editType === "income"
                    ? "bg-emerald-500/10 border-emerald-base text-emerald-base"
                    : "bg-foreground/[0.01] border-card-border text-foreground/40 hover:text-foreground hover:bg-foreground/[0.03]"
                }`}
              >
                Inflow (Income)
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditType("expense");
                  setEditCategory("Fuel");
                }}
                className={`py-3.5 rounded-xl border text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  editType === "expense"
                    ? "bg-rose-500/10 border-rose-500 text-rose-500"
                    : "bg-foreground/[0.01] border-card-border text-foreground/40 hover:text-foreground hover:bg-foreground/[0.03]"
                }`}
              >
                Outflow (Expense)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Amount */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Amount Rate ($)
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-foreground/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="number"
                  step="0.01"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-10 pr-4 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
                />
              </div>
            </div>
            {/* Date */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
                Log Date
              </label>
              <input
                required
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
              />
            </div>
          </div>

          {/* Category selection */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Associate Category
            </label>
            {editType === "income" ? (
              <select
                required
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all cursor-pointer"
              >
                <option value="Client Payment">
                  Client Payment (Invoiced Job)
                </option>
                <option value="Other">Other Income</option>
              </select>
            ) : (
              <select
                required
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all cursor-pointer"
              >
                <option value="Fuel">Fuel (Mowers, Truck rigs)</option>
                <option value="Plants & Mulch">
                  Plants & Mulch (Soil raw beds)
                </option>
                <option value="Equipment Repair">Equipment Repair</option>
                <option value="Labor">Labor wages</option>
                <option value="Marketing">Marketing (Publicity banners)</option>
                <option value="Other">Other Operational expense</option>
              </select>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-foreground/50 font-bold uppercase tracking-widest">
              Double-Entry Description Memo
            </label>
            <input
              required
              type="text"
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="e.g. Purchased 40 gallons of regular gas at Wawa Palm Beach"
              className="w-full px-3.5 py-3 text-xs font-semibold rounded-xl bg-foreground/[0.02] border border-card-border focus:border-emerald-base outline-none transition-all"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 rounded-xl text-xs font-extrabold text-white bg-forest hover:bg-emerald-base border border-emerald-700/20 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <span>Update Transaction in Ledger</span>
          </button>
        </form>
      </Modal>
    </div>
  );
}
