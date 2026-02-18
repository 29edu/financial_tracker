import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useTransactions } from "../context/TransactionContext";
import { useRecurring } from "../context/RecurringContext";
import {
  ChartBarIcon,
  HomeIcon,
  ArrowsRightLeftIcon,
  ShieldCheckIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CreditCardIcon,
  HeartIcon,
} from "@heroicons/react/24/outline";

const AUTH_PATHS = ["/login", "/register"];

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export default function Footer() {
  const location = useLocation();
  const { isDark } = useTheme();
  const { user } = useAuth();
  const { transactions, totalIncome, totalExpense, balance } =
    useTransactions();
  const { recurring } = useRecurring();

  if (AUTH_PATHS.includes(location.pathname)) return null;

  const year = new Date().getFullYear();

  const navLinks = [
    { label: "Dashboard", to: "/", icon: HomeIcon },
    { label: "Transactions", to: "/transactions", icon: ArrowsRightLeftIcon },
  ];

  const quickStats = [
    {
      label: "Current Balance",
      value: fmt(balance),
      icon: ShieldCheckIcon,
      color: balance >= 0 ? "text-green-500" : "text-red-500",
      bg:
        balance >= 0
          ? "bg-green-50 dark:bg-green-900/20"
          : "bg-red-50 dark:bg-red-900/20",
    },
    {
      label: "Total Income",
      value: fmt(totalIncome),
      icon: ArrowTrendingUpIcon,
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
    },
    {
      label: "Total Expenses",
      value: fmt(totalExpense),
      icon: ArrowTrendingDownIcon,
      color: "text-red-500",
      bg: "bg-red-50 dark:bg-red-900/20",
    },
    {
      label: "Recurring / Month",
      value: fmt(recurring.reduce((s, i) => s + Number(i.amount), 0)),
      icon: CreditCardIcon,
      color: "text-blue-500",
      bg: "bg-blue-50 dark:bg-blue-900/20",
    },
  ];

  return (
    <footer className="mt-auto border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Brand column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 group w-fit">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-md shadow-blue-500/30 group-hover:scale-105 transition-transform">
                <ChartBarIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-blue-300">
                Financial Tracker
              </span>
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed max-w-xs">
              Your personal finance companion. Track income, expenses, and
              recurring subscriptions — all in one place. Secure &amp; private.
            </p>
            {user && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-xs font-semibold text-blue-700 dark:text-blue-300">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                Signed in as {user.displayName || user.email}
              </div>
            )}
          </div>

          {/* Navigation + info column */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
              Navigation
            </h3>
            <ul className="space-y-2">
              {navLinks.map(({ label, to, icon: Icon }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className={`flex items-center gap-2.5 text-sm font-medium transition-colors group ${
                      location.pathname === to
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {label}
                    {location.pathname === to && (
                      <span className="ml-auto text-[10px] font-semibold bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">
                Summary
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  {transactions.length}
                </span>{" "}
                total transactions &nbsp;·&nbsp;
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  {recurring.length}
                </span>{" "}
                recurring
              </p>
            </div>
          </div>

          {/* Quick stats column */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
              Quick Stats
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {quickStats.map(({ label, value, icon: Icon, color, bg }) => (
                <div
                  key={label}
                  className={`${bg} rounded-xl px-3 py-3 flex flex-col gap-1`}
                >
                  <Icon className={`w-4 h-4 ${color}`} />
                  <p className={`text-sm font-bold ${color}`}>{value}</p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom strip */}
        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
            © {year} Financial Tracker. Made with{" "}
            <HeartIcon className="w-3.5 h-3.5 text-red-400 inline" /> for
            smarter finances.
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-green-400" />
              Data secured with Firebase
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              v1.0.0
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
