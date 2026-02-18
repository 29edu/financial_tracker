import { useState, useMemo } from "react";
import FilterBar from "../components/FilterBar";
import TransactionList from "../components/TransactionList";
import AddTransactionModal from "../components/AddTransactionModal";
import { useTransactions } from "../context/TransactionContext";
import { PlusIcon } from "@heroicons/react/24/outline";

export default function Transactions() {
  const { transactions, totalIncome, totalExpense, loading } =
    useTransactions();
  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    category: "all",
    sort: "date-desc",
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);

  const openAdd = () => {
    setEditData(null);
    setModalOpen(true);
  };
  const openEdit = (tx) => {
    setEditData(tx);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setEditData(null);
  };

  const filtered = useMemo(() => {
    let result = [...transactions];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (tx) =>
          tx.title.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          (tx.note && tx.note.toLowerCase().includes(q)),
      );
    }
    if (filters.type !== "all")
      result = result.filter((tx) => tx.type === filters.type);
    if (filters.category !== "all")
      result = result.filter((tx) => tx.category === filters.category);
    switch (filters.sort) {
      case "date-desc":
        result.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
      case "date-asc":
        result.sort((a, b) => new Date(a.date) - new Date(b.date));
        break;
      case "amount-desc":
        result.sort((a, b) => b.amount - a.amount);
        break;
      case "amount-asc":
        result.sort((a, b) => a.amount - b.amount);
        break;
    }
    return result;
  }, [transactions, filters]);

  const savingsRate =
    totalIncome > 0
      ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
      : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Transactions
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            All your financial records in one place.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all duration-200"
        >
          <PlusIcon className="w-4 h-4" />
          Add Transaction
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Records", value: transactions.length, unit: "" },
          {
            label: "Income Entries",
            value: transactions.filter((t) => t.type === "income").length,
            unit: "",
          },
          {
            label: "Expense Entries",
            value: transactions.filter((t) => t.type === "expense").length,
            unit: "",
          },
          { label: "Savings Rate", value: savingsRate, unit: "%" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm text-center"
          >
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stat.value}
              {stat.unit}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            All Transactions
            <span className="ml-2 text-sm font-normal text-gray-400 dark:text-gray-500">
              ({filtered.length} results)
            </span>
          </h2>
        </div>
        <FilterBar filters={filters} setFilters={setFilters} />
      </div>

      <TransactionList transactions={filtered} onEdit={openEdit} />

      <AddTransactionModal
        isOpen={modalOpen}
        onClose={closeModal}
        editData={editData}
      />

      {/* Floating Add Button (mobile) */}
      <button
        onClick={openAdd}
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-600 text-white rounded-full shadow-xl shadow-blue-500/40 hover:scale-110 transition-all duration-200 flex items-center justify-center z-40"
      >
        <PlusIcon className="w-6 h-6" />
      </button>
    </div>
  );
}
