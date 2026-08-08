import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Building2,
  Banknote,
  Smartphone,
  ArrowRight,
  User,
  PieChart as PieIcon,
  BarChart2,
  Plus,
  ArrowLeftRight,
  Tag,
  Calendar,
  Layers,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

interface DashboardPageProps {
  onNavigate: (tab: 'transactions' | 'transfers' | 'settings') => void;
  onOpenAddTransaction: () => void;
  onOpenAddTransfer: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onOpenAddTransaction,
  onOpenAddTransfer,
}) => {
  const {
    accounts,
    categories,
    dashboardMetrics,
    formatCurrency,
    dateFilter,
    getFilteredTransactions,
  } = useData();

  const [chartView, setChartView] = useState<'progress' | 'bar' | 'pie'>('progress');

  const {
    totalIncome,
    totalExpenses,
    netBalance,
    accountBalances,
    categorySpending,
    ownerExpenses,
  } = dashboardMetrics;

  // Last 5 expenses
  const recentExpenses = getFilteredTransactions({ type: 'expense' })
    .slice(0, 5);

  const accountIcon = (type: string) => {
    switch (type) {
      case 'bank':
        return <Building2 className="w-5 h-5 text-blue-600" />;
      case 'cash':
        return <Banknote className="w-5 h-5 text-emerald-600" />;
      case 'mobile_wallet':
        return <Smartphone className="w-5 h-5 text-amber-600" />;
      default:
        return <Wallet className="w-5 h-5 text-slate-600" />;
    }
  };

  const COLORS = ['#10b981', '#f43f5e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];

  return (
    <div className="space-y-6 pb-12">
      {/* 1. TOP SUMMARY METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Total Income Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Income
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-extrabold text-emerald-700 tracking-tight">
            {formatCurrency(totalIncome)}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-medium flex items-center gap-1">
            <span>Inflows for selected date filter</span>
          </p>
        </div>

        {/* Total Expenses Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Expenses
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-extrabold text-rose-600 tracking-tight">
            {formatCurrency(totalExpenses)}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-medium">
            Outflows for selected date filter
          </p>
        </div>

        {/* Net Balance / Surplus Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Net Profit / Surplus
            </span>
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                netBalance >= 0 ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
              }`}
            >
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div
            className={`text-2xl lg:text-3xl font-extrabold tracking-tight ${
              netBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
          >
            {formatCurrency(netBalance)}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-medium">
            Income minus Expenses
          </p>
        </div>
      </div>

      {/* 2. OWNER EXPENSES SECTION ("Owner der name dashboard") */}
      <div className="bg-white p-5 lg:p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-600" />
              <span>Owner Expenses & Draws Breakdown</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Expense distribution tagged under specific owners or family accounts
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
            {ownerExpenses.length} Tagged Owners
          </span>
        </div>

        {ownerExpenses.length === 0 ? (
          <div className="py-6 text-center text-slate-400 text-xs italic bg-slate-50/50 rounded-xl">
            No owner-tagged expenses recorded for this period. You can tag an owner when adding entries.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ownerExpenses.map((owner) => (
              <div
                key={owner.ownerName}
                className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>{owner.ownerName}</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {owner.percentage.toFixed(1)}% of tagged owner draws
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-slate-900">
                    {formatCurrency(owner.totalAmount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. ACCOUNTS BALANCES SECTION */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Account Balances</span>
            </h3>
            <p className="text-xs text-slate-500">
              Real-time liquid balances calculated across all income, expenses, and transfers
            </p>
          </div>
          <button
            onClick={onOpenAddTransfer}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Make Transfer</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {accounts.map((acc) => {
            const balance = accountBalances[acc.id] ?? acc.initialBalance;
            return (
              <div
                key={acc.id}
                className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-xs font-bold text-slate-800 capitalize">
                      {acc.name}
                    </span>
                    <p className="text-[10px] text-slate-400 capitalize font-medium">
                      {acc.type.replace('_', ' ')}
                      {acc.accountNumber && ` • ${acc.accountNumber}`}
                    </p>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    {accountIcon(acc.type)}
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100 flex items-baseline justify-between">
                  <span className="text-xs font-medium text-slate-400">Balance:</span>
                  <span
                    className={`text-lg font-bold ${
                      balance >= 0 ? 'text-slate-900' : 'text-rose-600'
                    }`}
                  >
                    {formatCurrency(balance)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. SPENDING BREAKDOWN & RECHARTS */}
      <div className="bg-white p-5 lg:p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              <span>Category Spending Breakdown</span>
            </h3>
            <p className="text-xs text-slate-500">
              Expenses categorized dynamically across Home, Raw materials, Delivery & Logistics, and Others
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
            <button
              onClick={() => setChartView('progress')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                chartView === 'progress'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setChartView('bar')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                chartView === 'bar'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Bar Chart</span>
            </button>
            <button
              onClick={() => setChartView('pie')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                chartView === 'pie'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <PieIcon className="w-3.5 h-3.5" />
              <span>Pie Chart</span>
            </button>
          </div>
        </div>

        {categorySpending.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm italic bg-slate-50/50 rounded-2xl">
            No expense transactions found for the active date filter.
          </div>
        ) : (
          <>
            {chartView === 'progress' && (
              <div className="space-y-4">
                {categorySpending.map((item, idx) => (
                  <div key={item.categoryId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                        <span>{item.categoryName}</span>
                        <span className="text-[10px] text-slate-400 font-normal bg-slate-100 px-2 py-0.5 rounded">
                          {item.group}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 font-medium text-[11px]">
                          {item.percentage.toFixed(1)}%
                        </span>
                        <span className="font-extrabold text-slate-900">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, item.percentage)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {chartView === 'bar' && (
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categorySpending}>
                    <XAxis dataKey="categoryName" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(val: any) => [formatCurrency(Number(val)), 'Amount']}
                    />
                    <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                      {categorySpending.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {chartView === 'pie' && (
              <div className="h-72 w-full pt-4 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categorySpending}
                      dataKey="amount"
                      nameKey="categoryName"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label={({ name, percent }) =>
                        `${name}: ${((percent || 0) * 100).toFixed(0)}%`
                      }
                    >
                      {categorySpending.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [formatCurrency(Number(val)), 'Amount']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}
      </div>

      {/* 5. LATEST EXPENSES (LAST 5) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Latest Expense Entries</h3>
            <p className="text-xs text-slate-500">Most recent transaction activity</p>
          </div>
          <button
            onClick={() => onNavigate('transactions')}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
          >
            <span>See all transactions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentExpenses.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs italic">
            No expenses recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentExpenses.map((tx) => {
              const cat = categories.find((c) => c.id === tx.categoryId);
              const acc = accounts.find((a) => a.id === tx.accountId);
              return (
                <div
                  key={tx.id}
                  className="p-4 hover:bg-slate-50/70 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 font-bold text-sm">
                      ৳
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                        <span>{cat?.name || 'Expense'}</span>
                        {tx.ownerName && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-normal">
                            Owner: {tx.ownerName}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {tx.date} &bull; Account: {acc?.name || 'Account'} {tx.note && ` &bull; "${tx.note}"`}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-extrabold text-rose-600">
                      - {formatCurrency(tx.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
