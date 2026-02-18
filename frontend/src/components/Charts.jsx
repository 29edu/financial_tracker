import { useTransactions } from "../context/TransactionContext";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useTheme } from "../context/ThemeContext";

const EXPENSE_COLORS = [
  "#8b5cf6",
  "#a78bfa",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#14b8a6",
  "#3b82f6",
  "#6366f1",
  "#84cc16",
];

const INCOME_COLOR = "#10b981";
const EXPENSE_COLOR = "#f43f5e";

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-4 py-3 shadow-xl">
        {label && (
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1">
            {label}
          </p>
        )}
        {payload.map((entry) => (
          <p
            key={entry.name}
            className="text-sm"
            style={{ color: entry.color || entry.fill }}
          >
            {entry.name}:{" "}
            <span className="font-bold">${entry.value?.toLocaleString()}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export default function Charts() {
  const { transactions } = useTransactions();
  const { isDark } = useTheme();

  const axisColor = isDark ? "#6b7280" : "#9ca3af";
  const gridColor = isDark ? "#1f2937" : "#f3f4f6";

  // Expense breakdown by category
  const expenseByCategory = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    }, {});

  const pieData = Object.entries(expenseByCategory)
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);

  // Monthly income vs expense
  const monthlyData = transactions.reduce((acc, tx) => {
    const month = new Date(tx.date).toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
    });
    if (!acc[month]) acc[month] = { month, income: 0, expense: 0 };
    if (tx.type === "income") acc[month].income += tx.amount;
    else acc[month].expense += tx.amount;
    return acc;
  }, {});

  const barData = Object.values(monthlyData).sort(
    (a, b) => new Date(a.month) - new Date(b.month),
  );

  const renderCustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }) => {
    if (percent < 0.06) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        fontWeight="600"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Expense Breakdown Pie */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">
          Expense Breakdown
        </h3>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-5">
          Spending by category
        </p>

        {pieData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
            No expense data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={95}
                paddingAngle={3}
                dataKey="value"
                labelLine={false}
                label={renderCustomLabel}
              >
                {pieData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={EXPENSE_COLORS[index % EXPENSE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => (
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {value}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Monthly Income vs Expenses Bar */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">
          Income vs Expenses
        </h3>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-5">
          Monthly comparison
        </p>

        {barData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
            No data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} barGap={4} barCategoryGap="30%">
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: axisColor }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  fill: isDark
                    ? "rgba(139,92,246,0.08)"
                    : "rgba(139,92,246,0.05)",
                }}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => (
                  <span className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                    {value}
                  </span>
                )}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill={INCOME_COLOR}
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="expense"
                name="Expense"
                fill={EXPENSE_COLOR}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
