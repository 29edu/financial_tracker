import { useState } from "react";
import { useTransactions } from "../context/TransactionContext";
import {
  PencilSquareIcon,
  TrashIcon,
  ArrowUpCircleIcon,
  ArrowDownCircleIcon,
} from "@heroicons/react/24/outline";

const CATEGORY_COLORS = {
  Employment:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Freelance:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Investment:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Housing:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  Food: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  Transport: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300",
  Entertainment:
    "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300",
  Health:
    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  Utilities:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  Other: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function DeleteConfirmModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-2xl max-w-sm w-full border border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-rose-100 dark:bg-rose-900/30 rounded-xl">
            <TrashIcon className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Delete Transaction
          </h3>
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
          Are you sure you want to delete this transaction? This action cannot
          be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium transition-all"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TransactionList({ transactions, onEdit }) {
  const { deleteTransaction } = useTransactions();
  const [deleteId, setDeleteId] = useState(null);

  if (transactions.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center shadow-sm">
        <div className="text-5xl mb-4">💸</div>
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">
          No transactions found
        </h3>
        <p className="text-sm text-gray-400 dark:text-gray-500">
          Try adjusting your filters or add a new transaction.
        </p>
      </div>
    );
  }

  return (
    <>
      {deleteId && (
        <DeleteConfirmModal
          onConfirm={() => {
            deleteTransaction(deleteId);
            setDeleteId(null);
          }}
          onCancel={() => setDeleteId(null)}
        />
      )}

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        {/* Table Header (desktop) */}
        <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Title
          </span>
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Category
          </span>
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Date
          </span>
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">
            Amount
          </span>
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-center">
            Actions
          </span>
        </div>

        {/* Transactions */}
        <div className="divide-y divide-gray-50 dark:divide-gray-800">
          {transactions.map((tx, idx) => (
            <div
              key={tx.id}
              className="group px-4 md:px-6 py-4 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors duration-150"
              style={{ animationDelay: `${idx * 30}ms` }}
            >
              {/* Desktop Row */}
              <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 items-center">
                {/* Title */}
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg flex-shrink-0 ${
                      tx.type === "income"
                        ? "bg-emerald-100 dark:bg-emerald-900/30"
                        : "bg-rose-100 dark:bg-rose-900/30"
                    }`}
                  >
                    {tx.type === "income" ? (
                      <ArrowUpCircleIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <ArrowDownCircleIcon className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {tx.title}
                    </p>
                    {tx.note && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-[180px]">
                        {tx.note}
                      </p>
                    )}
                  </div>
                </div>

                {/* Category */}
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium w-fit ${CATEGORY_COLORS[tx.category] || CATEGORY_COLORS.Other}`}
                >
                  {tx.category}
                </span>

                {/* Date */}
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {formatDate(tx.date)}
                </span>

                {/* Amount */}
                <span
                  className={`text-sm font-bold text-right ${
                    tx.type === "income"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {tx.type === "income" ? "+" : "-"}
                  {formatCurrency(tx.amount)}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={() => onEdit(tx)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 transition-all"
                    title="Edit"
                  >
                    <PencilSquareIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteId(tx.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30 dark:hover:text-rose-400 transition-all"
                    title="Delete"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mobile Card */}
              <div className="md:hidden flex items-center gap-3">
                <div
                  className={`p-2.5 rounded-xl flex-shrink-0 ${
                    tx.type === "income"
                      ? "bg-emerald-100 dark:bg-emerald-900/30"
                      : "bg-rose-100 dark:bg-rose-900/30"
                  }`}
                >
                  {tx.type === "income" ? (
                    <ArrowUpCircleIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <ArrowDownCircleIcon className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {tx.title}
                    </p>
                    <span
                      className={`text-sm font-bold ml-2 flex-shrink-0 ${
                        tx.type === "income"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.amount)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${CATEGORY_COLORS[tx.category] || CATEGORY_COLORS.Other}`}
                    >
                      {tx.category}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {formatDate(tx.date)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => onEdit(tx)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all"
                  >
                    <PencilSquareIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteId(tx.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-all"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
