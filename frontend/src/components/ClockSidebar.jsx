import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  PlusIcon,
  TrashIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { useRecurring } from "../context/RecurringContext";
import RecurringModal from "./RecurringModal";

const AUTH_PATHS = ["/login", "/register"];

const ORDINAL = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

function LiveClock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const weekday = now.toLocaleDateString("en-IN", { weekday: "long" });
  const date = now.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 p-4 text-white shadow-lg shadow-blue-500/20 flex-shrink-0">
      <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-2">
        Current Time
      </p>
      <p className="text-2xl font-bold tracking-tight tabular-nums leading-none">
        {time}
      </p>
      <div className="mt-2 pt-2 border-t border-white/20">
        <p className="text-sm font-semibold text-white">{weekday}</p>
        <p className="text-xs text-blue-200 mt-0.5">{date}</p>
      </div>
    </div>
  );
}

function RecurringList({ onAdd }) {
  const { recurring, loading, deleteRecurring } = useRecurring();
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this recurring expense?")) return;
    setDeletingId(id);
    await deleteRecurring(id);
    setDeletingId(null);
  };

  const today = new Date().getDate();
  const monthKey = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  })();

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Section header */}
      <div className="flex items-center justify-between mb-2 flex-shrink-0">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
          Monthly Expenses
        </p>
        <button
          onClick={onAdd}
          className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all"
          title="Add recurring expense"
        >
          <PlusIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Monthly total */}
      {recurring.length > 0 && (
        <div className="flex-shrink-0 rounded-xl bg-blue-50 dark:bg-blue-900/20 px-3 py-2 mb-2">
          <p className="text-[10px] text-blue-500 dark:text-blue-400 uppercase tracking-wide font-semibold">
            Monthly Total
          </p>
          <p className="text-sm font-bold text-blue-700 dark:text-blue-300">
            {fmt(recurring.reduce((s, i) => s + Number(i.amount), 0))}
          </p>
        </div>
      )}

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
        {loading ? (
          <div className="flex justify-center py-4">
            <div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          </div>
        ) : recurring.length === 0 ? (
          <div className="text-center py-4">
            <ArrowPathIcon className="w-7 h-7 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
              No recurring expenses yet.
            </p>
            <button
              onClick={onAdd}
              className="text-xs text-blue-500 hover:underline font-semibold mt-1"
            >
              + Add one
            </button>
          </div>
        ) : (
          recurring.map((item) => {
            const isProcessed = item.lastProcessed === monthKey;
            const isDue = today >= Number(item.dayOfMonth);
            return (
              <div
                key={item.id}
                className="group flex items-start gap-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 px-2.5 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
              >
                {/* Status dot */}
                <span
                  className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${
                    isProcessed
                      ? "bg-green-400"
                      : isDue
                        ? "bg-orange-400"
                        : "bg-gray-300 dark:bg-gray-600"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                    <span className="text-xs font-bold text-red-500">
                      {fmt(item.amount)}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      · {ORDINAL(Number(item.dayOfMonth))}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-gray-600">
                    {item.category}
                  </span>
                </div>
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all flex-shrink-0 mt-0.5"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Legend */}
      {recurring.length > 0 && (
        <div className="flex-shrink-0 mt-2 space-y-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-[10px] text-gray-400 dark:text-gray-500">
              Deducted this month
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-orange-400" />
            <span className="text-[10px] text-gray-400 dark:text-gray-500">
              Due · auto-deducting
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600" />
            <span className="text-[10px] text-gray-400 dark:text-gray-500">
              Upcoming
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClockSidebar() {
  const location = useLocation();
  const [modalOpen, setModalOpen] = useState(false);

  if (AUTH_PATHS.includes(location.pathname)) return null;

  return (
    <>
      <aside className="hidden lg:flex flex-col fixed left-0 top-16 h-[calc(100vh-4rem)] w-56 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 z-30 p-4 gap-4 overflow-hidden">
        <LiveClock />
        <div className="border-t border-gray-100 dark:border-gray-800 flex-shrink-0" />
        <RecurringList onAdd={() => setModalOpen(true)} />
      </aside>
      <RecurringModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
