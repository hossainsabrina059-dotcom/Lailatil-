import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Scale,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Users,
  Edit2,
  Save,
  PieChart as PieIcon,
  Layers,
  ArrowRight,
  Info,
  Building2,
  FileSpreadsheet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';

export const IncomeVsExpensePage: React.FC = () => {
  const {
    transactions,
    categories,
    accounts,
    dateFilter,
    setDateFilter,
    getFilteredTransactions,
    getMonthlyReconciliation,
    setMonthlyReconciliation,
    calculatedAccountBalances,
    formatCurrency,
  } = useData();

  const currentMonthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(currentMonthKey);

  // Reconciliation state for current selected month
  const currentReconciliation = getMonthlyReconciliation(selectedMonthKey);
  const [isEditingReconciliation, setIsEditingReconciliation] = useState(false);
  const [hasInput, setHasInput] = useState<string>(
    currentReconciliation?.actualHasAmount.toString() || ''
  );
  const [varianceNoteInput, setVarianceNoteInput] = useState<string>(
    currentReconciliation?.varianceNote || ''
  );

  const filteredTxs = getFilteredTransactions();

  // 1. Calculate Ledger Opening Balance / Total Account Balances
  const ledgerTotalBalance = (Object.values(calculatedAccountBalances) as number[]).reduce(
    (a: number, b: number) => a + Number(b || 0),
    0
  );

  // Physical HAS amount vs calculated SHOULD HAVE
  const actualHasAmount = currentReconciliation
    ? currentReconciliation.actualHasAmount
    : ledgerTotalBalance;
  const varianceDifference = actualHasAmount - ledgerTotalBalance;

  const handleSaveReconciliation = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedHas = parseFloat(hasInput);
    if (isNaN(parsedHas)) {
      alert('Please enter a valid numeric physical cash/bank amount');
      return;
    }

    setMonthlyReconciliation({
      monthKey: selectedMonthKey,
      actualHasAmount: parsedHas,
      calculatedShouldHaveAmount: ledgerTotalBalance,
      varianceNote: varianceNoteInput.trim() || undefined,
      updatedAt: new Date().toISOString(),
    });

    setIsEditingReconciliation(false);
  };

  // 2. Income vs Expense Aggregations
  const incomeTxs = filteredTxs.filter((t) => t.type === 'income');
  const expenseTxs = filteredTxs.filter((t) => t.type === 'expense');

  const totalIncome = incomeTxs.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const totalExpense = expenseTxs.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const netIncome = totalIncome - totalExpense;
  const profitMarginPct = totalIncome > 0 ? (netIncome / totalIncome) * 100 : 0;

  // Group Expenses by Category Group
  const expenseByGroup: Record<string, { total: number; categories: Record<string, number> }> = {};
  expenseTxs.forEach((tx) => {
    const cat = categories.find((c) => c.id === tx.categoryId);
    const groupName = cat?.group || 'Other Expenses';
    const catName = cat?.name || 'General Expense';

    if (!expenseByGroup[groupName]) {
      expenseByGroup[groupName] = { total: 0, categories: {} };
    }
    expenseByGroup[groupName].total += Number(tx.amount || 0);
    expenseByGroup[groupName].categories[catName] =
      (expenseByGroup[groupName].categories[catName] || 0) + Number(tx.amount || 0);
  });

  // Group Income by Category
  const incomeByCategory: Record<string, number> = {};
  incomeTxs.forEach((tx) => {
    const cat = categories.find((c) => c.id === tx.categoryId);
    const catName = cat?.name || 'General Income';
    incomeByCategory[catName] = (incomeByCategory[catName] || 0) + Number(tx.amount || 0);
  });

  // 3. Special Owner Installment & Draws Segment
  const targetOwners = ['LAILA AFROZ', 'JHINUK (Choto apu)', 'Gazi Salahuddin faruk'];
  const ownerDrawsData = useMemo(() => {
    return targetOwners.map((ownerName) => {
      const ownerTxs = expenseTxs.filter(
        (t) =>
          t.ownerName &&
          t.ownerName.toLowerCase().trim() === ownerName.toLowerCase().trim()
      );
      const cumulativeTotal = ownerTxs.reduce((sum, t) => sum + Number(t.amount || 0), 0);

      return {
        ownerName,
        cumulativeTotal,
        installments: ownerTxs,
      };
    });
  }, [expenseTxs]);

  // Chart Monthly Bar Data (Last 6 months)
  const chartData = useMemo(() => {
    const monthMap: Record<string, { monthName: string; income: number; expense: number }> = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    transactions.forEach((tx) => {
      const d = new Date(tx.date);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const name = `${months[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;

      if (!monthMap[key]) {
        monthMap[key] = { monthName: name, income: 0, expense: 0 };
      }

      if (tx.type === 'income') {
        monthMap[key].income += Number(tx.amount || 0);
      } else {
        monthMap[key].expense += Number(tx.amount || 0);
      }
    });

    return Object.keys(monthMap)
      .sort()
      .slice(-6)
      .map((k) => monthMap[k]);
  }, [transactions]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Scale className="w-6 h-6 text-emerald-600" />
            <span>Income vs Expenditure Analysis</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Lailatil monthly operating finances, beginning balance reconciliation, and owner installment draws
          </p>
        </div>

        {/* Date Filter Quick Selector */}
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <select
            value={dateFilter.type}
            onChange={(e) => setDateFilter({ type: e.target.value as any })}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
          >
            <option value="this_month">This Month</option>
            <option value="today">Today</option>
            <option value="this_week">This Week</option>
            <option value="this_year">This Year (2025)</option>
            <option value="fy24_25">Fiscal Year 2024-2025</option>
            <option value="all">All Historical Time</option>
          </select>
        </div>
      </div>

      {/* 1. BEGINNING OF MONTH BALANCE RECONCILIATION ("HAS" VS "SHOULD HAVE") */}
      <div className="p-6 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 rounded-2xl text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider border border-amber-300/30">
                Monthly Cash Verification
              </span>
              <span className="text-xs text-slate-300 font-mono">Month: {selectedMonthKey}</span>
            </div>
            <h3 className="text-lg font-black text-white">
              Beginning/Current Balance: "Has" vs "Should Have"
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Compare physical cash & bank money Lailatil actually <strong>HAS</strong> in hand against what the system ledger calculates Lailatil <strong>SHOULD HAVE</strong>.
            </p>
          </div>

          <button
            onClick={() => {
              setHasInput(actualHasAmount.toString());
              setVarianceNoteInput(currentReconciliation?.varianceNote || '');
              setIsEditingReconciliation(!isEditingReconciliation);
            }}
            className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer self-start md:self-auto shrink-0"
          >
            <Edit2 className="w-4 h-4" />
            <span>{isEditingReconciliation ? 'Close Editor' : 'Reconcile Physical Cash'}</span>
          </button>
        </div>

        {/* Edit Drawer */}
        {isEditingReconciliation ? (
          <form
            onSubmit={handleSaveReconciliation}
            className="mt-6 p-4 bg-slate-900/90 rounded-xl border border-slate-700/80 space-y-4 animate-in fade-in duration-150"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Physical Cash & Bank Lailatil HAS (৳ Taka) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={hasInput}
                  onChange={(e) => setHasInput(e.target.value)}
                  placeholder="Enter physical cash count"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-xl text-sm font-bold text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Calculated Ledger SHOULD HAVE (৳ Taka)
                </label>
                <div className="w-full px-3 py-2 bg-slate-800/60 border border-slate-700 rounded-xl text-sm font-bold text-slate-300">
                  {formatCurrency(ledgerTotalBalance)}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Variance Explanation / Audit Note
              </label>
              <input
                type="text"
                value={varianceNoteInput}
                onChange={(e) => setVarianceNoteInput(e.target.value)}
                placeholder="e.g. Minor cash rounding or pending courier deposit"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-xl text-xs font-medium text-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingReconciliation(false)}
                className="px-3 py-1.5 text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg shadow-sm flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Reconciliation</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-800">
            {/* HAS */}
            <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Amount Lailatil HAS
              </p>
              <p className="text-2xl font-black text-amber-400 mt-0.5">
                {formatCurrency(actualHasAmount)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Physical count & verified bank balances
              </p>
            </div>

            {/* SHOULD HAVE */}
            <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Amount Lailatil SHOULD HAVE
              </p>
              <p className="text-2xl font-black text-white mt-0.5">
                {formatCurrency(ledgerTotalBalance)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                System ledger total calculated from all accounts
              </p>
            </div>

            {/* DIFFERENCE / VARIANCE */}
            <div
              className={`p-4 rounded-xl border ${
                varianceDifference === 0
                  ? 'bg-emerald-900/40 border-emerald-500/40'
                  : varianceDifference > 0
                  ? 'bg-blue-900/40 border-blue-500/40'
                  : 'bg-rose-900/40 border-rose-500/40'
              }`}
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1">
                {varianceDifference === 0 ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                )}
                Difference / Variance
              </p>
              <p
                className={`text-2xl font-black mt-0.5 ${
                  varianceDifference === 0
                    ? 'text-emerald-400'
                    : varianceDifference > 0
                    ? 'text-blue-300'
                    : 'text-rose-400'
                }`}
              >
                {varianceDifference === 0
                  ? '৳ 0.00 (Balanced)'
                  : `${varianceDifference > 0 ? '+' : ''}${formatCurrency(varianceDifference)}`}
              </p>
              <p className="text-[11px] text-slate-300 mt-1">
                {currentReconciliation?.varianceNote ||
                  (varianceDifference === 0
                    ? 'Perfect match between ledger and cash!'
                    : 'Variance present. Click reconcile to update note.')}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. OVERALL INCOME VS EXPENDITURE SUMMARY METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Lailatil Income
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-600">{formatCurrency(totalIncome)}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {incomeTxs.length} income entries recorded
          </p>
        </div>

        {/* Total Expense */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Lailatil Expenditure
            </span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-600">{formatCurrency(totalExpense)}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {expenseTxs.length} expenditure entries recorded
          </p>
        </div>

        {/* Net Profit / Surplus */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Net Profit / Margin
            </span>
            <div
              className={`p-2 rounded-xl ${
                netIncome >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}
            >
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p
            className={`text-2xl font-black ${
              netIncome >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {formatCurrency(netIncome)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 font-semibold">
            Profit Margin: <span className="text-slate-900">{profitMarginPct.toFixed(1)}%</span>
          </p>
        </div>

        {/* Total Owner Installment Draws */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Owner Installment Draws
            </span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-purple-900">
            {formatCurrency(
              ownerDrawsData.reduce((sum, o) => sum + o.cumulativeTotal, 0)
            )}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Draws taken by 3 primary owners
          </p>
        </div>
      </div>

      {/* 3. HISTORICAL MONTHLY TREND CHART */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <PieIcon className="w-4 h-4 text-emerald-600" />
          <span>Monthly Income vs Expenditure Overview</span>
        </h3>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="monthName" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                tickFormatter={(val) => `৳${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: any) => [formatCurrency(Number(value)), '']}
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderRadius: '12px',
                  color: '#FFF',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="income" name="Income (৳)" fill="#10B981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expense" name="Expenditure (৳)" fill="#F43F5E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. OWNER INSTALLMENTS & DRAWS SEPARATE REPORT CELL / SECTION */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-6">
        <div>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-600" />
              <span>Owner Installment & Draw Breakdown Segment</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium bg-slate-100 px-3 py-1 rounded-full">
              Itemized Who Took How Much
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Dedicated report segment tracking installment draws taken by <strong>LAILA AFROZ</strong>, <strong>JHINUK (Choto apu)</strong>, and <strong>Gazi Salahuddin faruk</strong>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ownerDrawsData.map((owner) => (
            <div
              key={owner.ownerName}
              className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Owner Draw Cell
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                    {owner.installments.length} Installments
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">{owner.ownerName}</h4>
                <p className="text-xl font-black text-amber-700 mt-1">
                  {formatCurrency(owner.cumulativeTotal)}
                </p>
              </div>

              {/* Installment Items */}
              <div className="space-y-2 pt-3 border-t border-slate-200">
                <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Installment Details
                </p>
                {owner.installments.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No draws taken in this period.</p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {owner.installments.map((inst) => {
                      const acc = accounts.find((a) => a.id === inst.accountId);
                      return (
                        <div
                          key={inst.id}
                          className="p-2 bg-white rounded-lg border border-slate-200/70 text-xs flex items-center justify-between"
                        >
                          <div>
                            <p className="font-bold text-slate-800">
                              {formatCurrency(inst.amount)}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {inst.date} • {acc?.name || 'Account'}
                            </p>
                          </div>
                          {inst.note && (
                            <span className="text-[10px] text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded truncate max-w-[100px]">
                              {inst.note}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. EXPENDITURE BY CATEGORY GROUP BREAKDOWN TABLE */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-rose-600" />
          <span>Expenditure Breakdown by Group (Bottles, Raw Materials, Salaries, etc.)</span>
        </h3>

        <div className="divide-y divide-slate-100">
          {Object.entries(expenseByGroup).length === 0 ? (
            <p className="text-xs text-slate-500 italic py-4">No expenditures recorded in this period.</p>
          ) : (
            Object.entries(expenseByGroup).map(([groupName, groupData]) => {
              const groupPct = totalExpense > 0 ? (groupData.total / totalExpense) * 100 : 0;
              return (
                <div key={groupName} className="py-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                      <h4 className="text-xs font-bold text-slate-900">{groupName}</h4>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">
                        {formatCurrency(groupData.total)}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">
                        {groupPct.toFixed(1)}% of total expenditure
                      </p>
                    </div>
                  </div>

                  {/* Subcategories */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pl-4">
                    {Object.entries(groupData.categories).map(([catName, catAmt]) => (
                      <div
                        key={catName}
                        className="p-2 bg-slate-50 rounded-xl border border-slate-200/60 text-xs flex items-center justify-between"
                      >
                        <span className="text-slate-700 font-medium truncate">{catName}</span>
                        <span className="font-bold text-slate-900 ml-2">
                          {formatCurrency(catAmt)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
