import { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useRecurring } from "../context/RecurringContext";

const EXPENSE_CATEGORIES = [
  "Subscription",
  "Bills",
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Health",
  "Education",
  "Other",
];

const ORDINAL = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const DEFAULT_FORM = {
  name: "",
  amount: "",
  category: "Subscription",
  dayOfMonth: "1",
};

export default function RecurringModal({ isOpen, onClose }) {
  const { addRecurring } = useRecurring();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setForm(DEFAULT_FORM);
      setErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0)
      e.amount = "Enter a valid amount";
    const day = Number(form.dayOfMonth);
    if (!day || day < 1 || day > 28)
      e.dayOfMonth = "Choose a day between 1 and 28";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setSaving(true);
    await addRecurring({
      name: form.name.trim(),
      amount: Number(form.amount),
      category: form.category,
      dayOfMonth: Number(form.dayOfMonth),
    });
    setSaving(false);
    onClose();
  };

  const inputCls =
    "w-full px-3 py-2 rounded-lg border text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all";
  const labelCls =
    "block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1 uppercase tracking-wide";
  const errorCls = "text-xs text-red-500 mt-1";

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Add Recurring Expense
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Auto-deducted each month on the selected day
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Name */}
          <div>
            <label className={labelCls}>Subscription / Expense Name</label>
            <input
              type="text"
              placeholder="e.g. Netflix, Rent, Gym"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={`${inputCls} ${errors.name ? "border-red-400" : "border-gray-200 dark:border-gray-700"}`}
            />
            {errors.name && <p className={errorCls}>{errors.name}</p>}
          </div>

          {/* Amount */}
          <div>
            <label className={labelCls}>Monthly Amount (₹)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">
                ₹
              </span>
              <input
                type="number"
                min="1"
                step="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className={`${inputCls} pl-7 ${errors.amount ? "border-red-400" : "border-gray-200 dark:border-gray-700"}`}
              />
            </div>
            {errors.amount && <p className={errorCls}>{errors.amount}</p>}
          </div>

          {/* Category */}
          <div>
            <label className={labelCls}>Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={`${inputCls} border-gray-200 dark:border-gray-700 cursor-pointer appearance-none`}
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Day of month */}
          <div>
            <label className={labelCls}>Deduction Day Each Month</label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max="28"
                value={form.dayOfMonth}
                onChange={(e) =>
                  setForm({ ...form, dayOfMonth: e.target.value })
                }
                className={`${inputCls} w-24 text-center ${errors.dayOfMonth ? "border-red-400" : "border-gray-200 dark:border-gray-700"}`}
              />
              {form.dayOfMonth &&
                !isNaN(form.dayOfMonth) &&
                Number(form.dayOfMonth) >= 1 &&
                Number(form.dayOfMonth) <= 28 && (
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Every month on the{" "}
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      {ORDINAL(Number(form.dayOfMonth))}
                    </span>
                  </span>
                )}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Max day: 28 (safe for all months)
            </p>
            {errors.dayOfMonth && (
              <p className={errorCls}>{errors.dayOfMonth}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-sm font-semibold shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? "Saving…" : "Add Recurring"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
