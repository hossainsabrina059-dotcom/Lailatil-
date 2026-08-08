import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import {
  FileSpreadsheet,
  Download,
  Calendar,
  Filter,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  User,
  Layers,
  HandCoins,
} from 'lucide-react';
import * as XLSX from 'xlsx';

export const ReportsPage: React.FC = () => {
  const {
    accounts,
    categories,
    transactions,
    loans,
    dateFilter,
    getFilteredTransactions,
    formatCurrency,
  } = useData();

  const [exportStart, setExportStart] = useState<string>(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0]
  );
  const [exportEnd, setExportEnd] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [useCustomRange, setUseCustomRange] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Get active dataset for export
  const activeTxs = useCustomRange
    ? getFilteredTransactions({
        dateFilterOverride: {
          type: 'custom',
          startDate: exportStart,
          endDate: exportEnd,
        },
      })
    : getFilteredTransactions();

  // Helper to format rows for Excel
  const formatTxsForExcel = (txList: typeof activeTxs) => {
    return txList.map((tx) => {
      const cat = categories.find((c) => c.id === tx.categoryId);
      const acc = accounts.find((a) => a.id === tx.accountId);
      return {
        'Date': tx.date,
        'Type': tx.type.toUpperCase(),
        'Category Name': cat?.name || 'Unassigned',
        'Group': cat?.group || 'Unassigned',
        'Account': acc?.name || 'Unassigned',
        'Amount (৳)': tx.amount,
        'Owner Tag': tx.ownerName || 'None',
        'Note / Description': tx.note || '',
      };
    });
  };

  // 1. Export Full Transaction List (.xlsx)
  const exportFullTransactionsExcel = () => {
    const data = formatTxsForExcel(activeTxs);
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'All Transactions');

    XLSX.writeFile(
      workbook,
      `Lailatil_All_Transactions_${new Date().toISOString().split('T')[0]}.xlsx`
    );
    setSuccessMsg('Exported Full Transaction List to Excel!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // 2. Export Expenses Only (.xlsx)
  const exportExpensesOnlyExcel = () => {
    const expenses = activeTxs.filter((t) => t.type === 'expense');
    const data = formatTxsForExcel(expenses);
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Expense Ledger');

    XLSX.writeFile(
      workbook,
      `Lailatil_Expenses_Only_${new Date().toISOString().split('T')[0]}.xlsx`
    );
    setSuccessMsg('Exported Expenses Only to Excel!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // 3. Export Owner Expenses Separately (.xlsx)
  const exportOwnerExpensesExcel = () => {
    const ownerTxs = activeTxs.filter((t) => t.ownerName && t.ownerName.trim().length > 0);

    // Group summary by owner
    const ownerSummary: Record<string, { total: number; count: number }> = {};
    ownerTxs.forEach((tx) => {
      const name = tx.ownerName!;
      if (!ownerSummary[name]) {
        ownerSummary[name] = { total: 0, count: 0 };
      }
      ownerSummary[name].total += tx.amount;
      ownerSummary[name].count += 1;
    });

    const summaryRows = Object.entries(ownerSummary).map(([ownerName, stats]) => ({
      'Owner / Stakeholder': ownerName,
      'Total Expenses (৳)': stats.total,
      'Transaction Count': stats.count,
    }));

    const detailRows = formatTxsForExcel(ownerTxs);

    const workbook = XLSX.utils.book_new();
    const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
    const detailSheet = XLSX.utils.json_to_sheet(detailRows);

    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Owner Summary');
    XLSX.utils.book_append_sheet(workbook, detailSheet, 'Owner Itemized List');

    XLSX.writeFile(
      workbook,
      `Lailatil_Owner_Expenses_${new Date().toISOString().split('T')[0]}.xlsx`
    );
    setSuccessMsg('Exported Owner Expenses Breakdown to Excel!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // 5. Export Loans & Repayments (.xlsx)
  const exportLoansExcel = () => {
    const loanRows = loans.map((l) => {
      const paidTotal = l.payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
      return {
        'Loan Title': l.title,
        'Type': l.type === 'given_to_lailatil' ? 'Given To Lailatil (Liability)' : 'Given By Lailatil (Lent)',
        'Party Name': l.partyName,
        'Principal Amount (৳)': l.totalAmount,
        'Repaid / Collected (৳)': paidTotal,
        'Outstanding (৳)': l.totalAmount - paidTotal,
        'Status': l.status.toUpperCase(),
        'Start Date': l.startDate,
        'Due Date': l.dueDate || 'N/A',
        'Note': l.note || '',
      };
    });

    const paymentRows: any[] = [];
    loans.forEach((l) => {
      l.payments.forEach((p) => {
        const acc = accounts.find((a) => a.id === p.accountId);
        paymentRows.push({
          'Loan Title': l.title,
          'Party Name': l.partyName,
          'Payment Date': p.date,
          'Payment Amount (৳)': p.amount,
          'Account Used': acc?.name || 'N/A',
          'Payment Note': p.note || '',
        });
      });
    });

    const workbook = XLSX.utils.book_new();
    const loanSheet = XLSX.utils.json_to_sheet(loanRows);
    const paySheet = XLSX.utils.json_to_sheet(paymentRows);

    XLSX.utils.book_append_sheet(workbook, loanSheet, 'Loans Overview');
    XLSX.utils.book_append_sheet(workbook, paySheet, 'Installment History');

    XLSX.writeFile(
      workbook,
      `Lailatil_Loans_Report_${new Date().toISOString().split('T')[0]}.xlsx`
    );
    setSuccessMsg('Exported Loans & Installments Report to Excel!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };
  const exportSummaryReportExcel = () => {
    // Category totals
    const catMap: Record<string, { name: string; group: string; income: number; expense: number }> = {};

    categories.forEach((c) => {
      catMap[c.id] = { name: c.name, group: c.group, income: 0, expense: 0 };
    });

    activeTxs.forEach((tx) => {
      if (!catMap[tx.categoryId]) {
        const cat = categories.find((c) => c.id === tx.categoryId);
        catMap[tx.categoryId] = {
          name: cat?.name || 'Other',
          group: cat?.group || 'Other',
          income: 0,
          expense: 0,
        };
      }
      if (tx.type === 'income') {
        catMap[tx.categoryId].income += tx.amount;
      } else {
        catMap[tx.categoryId].expense += tx.amount;
      }
    });

    const categorySummaryRows = Object.values(catMap)
      .filter((c) => c.income > 0 || c.expense > 0)
      .map((c) => ({
        'Category Name': c.name,
        'Group': c.group,
        'Total Income (৳)': c.income,
        'Total Expense (৳)': c.expense,
        'Net (৳)': c.income - c.expense,
      }));

    // Monthly breakdown
    const monthMap: Record<string, { income: number; expense: number }> = {};

    activeTxs.forEach((tx) => {
      const monthKey = tx.date.substring(0, 7); // YYYY-MM
      if (!monthMap[monthKey]) {
        monthMap[monthKey] = { income: 0, expense: 0 };
      }
      if (tx.type === 'income') {
        monthMap[monthKey].income += tx.amount;
      } else {
        monthMap[monthKey].expense += tx.amount;
      }
    });

    const monthlySummaryRows = Object.entries(monthMap)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, data]) => ({
        'Month': month,
        'Income (৳)': data.income,
        'Expenses (৳)': data.expense,
        'Net Profit (৳)': data.income - data.expense,
      }));

    const workbook = XLSX.utils.book_new();
    const catSheet = XLSX.utils.json_to_sheet(categorySummaryRows);
    const monthSheet = XLSX.utils.json_to_sheet(monthlySummaryRows);

    XLSX.utils.book_append_sheet(workbook, catSheet, 'Totals by Category');
    XLSX.utils.book_append_sheet(workbook, monthSheet, 'Totals by Month');

    XLSX.writeFile(
      workbook,
      `Lailatil_Financial_Summary_${new Date().toISOString().split('T')[0]}.xlsx`
    );
    setSuccessMsg('Exported Financial Summary Report to Excel!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
          <span>Financial Reports & Excel Export</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Generate formatted Excel spreadsheets (.xlsx) for complete transactions, expenses, owner draws, and category summaries
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* DATE RANGE FILTER SELECTION FOR EXPORT */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-emerald-600" /> Export Range Selection
          </span>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-600 font-medium cursor-pointer flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={useCustomRange}
                onChange={(e) => setUseCustomRange(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Use Custom Export Date Range</span>
            </label>
          </div>
        </div>

        {useCustomRange ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={exportStart}
                onChange={(e) => setExportStart(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                End Date
              </label>
              <input
                type="date"
                value={exportEnd}
                onChange={(e) => setExportEnd(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Currently exporting entries based on global date filter ({dateFilter.type.replace('_', ' ')}). Selected count: <strong className="text-slate-900 font-bold">{activeTxs.length} transactions</strong>.
          </p>
        )}
      </div>

      {/* EXPORT CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Full Transaction List */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-3">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Full Transaction List (.xlsx)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Exports every income and expense entry with date, type, category, account, amount (৳), owner tag, and description notes.
            </p>
          </div>

          <button
            onClick={exportFullTransactionsExcel}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Full Transactions Excel</span>
          </button>
        </div>

        {/* Card 2: Expenses Only */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold mb-3">
              <TrendingDown className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Expenses Only (.xlsx)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Filtered spreadsheet containing strictly expense transactions across Home, Raw materials, Delivery & Logistics, and Others.
            </p>
          </div>

          <button
            onClick={exportExpensesOnlyExcel}
            className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Expenses Only Excel</span>
          </button>
        </div>

        {/* Card 3: Owner Expenses Export */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-3">
              <User className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Owner Expenses & Draws (.xlsx)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Exports separate worksheets with (a) Owner Summary Totals (Sabrina, Family, etc.) and (b) Itemized list of owner-tagged transactions.
            </p>
          </div>

          <button
            onClick={exportOwnerExpensesExcel}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Owner Expenses Excel</span>
          </button>
        </div>

        {/* Card 4: Summary Report */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Summary Report (Category & Monthly) (.xlsx)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              High-level executive financial report with worksheets for Totals by Category and Totals by Month (Income, Expense, Net).
            </p>
          </div>

          <button
            onClick={exportSummaryReportExcel}
            className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Summary Report Excel</span>
          </button>
        </div>

        {/* Card 5: Loans & Repayments Report */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-3">
              <HandCoins className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Loans & Installments Ledger (.xlsx)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Exports separate worksheets for (a) Loans Overview with outstanding balances and (b) Complete installment payment log.
            </p>
          </div>

          <button
            onClick={exportLoansExcel}
            className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Loans & Installments Excel</span>
          </button>
        </div>

        {/* Card 6: Standalone HTML Demo Download */}
        <div className="bg-gradient-to-br from-emerald-900 to-slate-900 text-white p-6 rounded-2xl border border-emerald-700/50 shadow-md flex flex-col justify-between space-y-4 md:col-span-2">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider border border-emerald-300/30">
                Single-File Offline Web Demo
              </span>
            </div>
            <h3 className="text-base font-bold text-white">
              Download Standalone Demo HTML File (.html)
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Download a complete, single-file HTML version containing the React UI, Tailwind styles, sample transactions, loan logs, and cash reconciliation. Opens in any browser offline without needing a server!
            </p>
          </div>

          <a
            href="/lailatil_demo.html"
            download="lailatil_oil_mills_demo.html"
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer text-center"
          >
            <Download className="w-4 h-4" />
            <span>Download Standalone Demo HTML File</span>
          </a>
        </div>
      </div>
    </div>
  );
};
