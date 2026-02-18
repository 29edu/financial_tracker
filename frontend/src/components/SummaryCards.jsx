import { useTransactions } from "../context/TransactionContext";
import {
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  WalletIcon,
} from "@heroicons/react/24/outline";

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);
}

function Card({
  title,
  value,
  icon: Icon,
  colorClass,
  bgGradient,
  shadow,
  change,
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-6 ${bgGradient} ${shadow} 
        hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 group cursor-default`}
    >
      {/* Background decorative circle */}
      <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10 group-hover:scale-110 transition-transform duration-300" />
      <div className="absolute -bottom-6 -right-8 w-32 h-32 rounded-full bg-white/5 group-hover:scale-110 transition-transform duration-300" />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-white/80 mb-1">{title}</p>
          <p className="text-3xl font-bold text-white mt-2">
            {formatCurrency(value)}
          </p>
          {change !== undefined && (
            <p className="text-xs text-white/70 mt-2 flex items-center gap-1">
              <span>{change >= 0 ? "↑" : "↓"}</span>
              <span>{Math.abs(change)}% from last month</span>
            </p>
          )}
        </div>
        <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}

export default function SummaryCards() {
  const { balance, totalIncome, totalExpense } = useTransactions();

  const savingsRate =
    totalIncome > 0
      ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
      : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <Card
        title="Total Balance"
        value={balance}
        icon={WalletIcon}
        bgGradient="bg-gradient-to-br from-blue-600 to-blue-700"
        shadow="shadow-lg shadow-blue-500/30"
        change={savingsRate}
      />
      <Card
        title="Total Income"
        value={totalIncome}
        icon={ArrowTrendingUpIcon}
        bgGradient="bg-gradient-to-br from-emerald-500 to-teal-600"
        shadow="shadow-lg shadow-emerald-500/30"
      />
      <Card
        title="Total Expenses"
        value={totalExpense}
        icon={ArrowTrendingDownIcon}
        bgGradient="bg-gradient-to-br from-rose-500 to-pink-600"
        shadow="shadow-lg shadow-rose-500/30"
      />
    </div>
  );
}
