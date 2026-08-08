import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Transaction } from '../types';
import {
  Search,
  Filter,
  Trash2,
  Edit2,
  Plus,
  ArrowUpDown,
  Tag,
  CreditCard,
  User,
  Calendar,
  X,
  TrendingUp,
  TrendingDown,
  ReceiptText,
  Image as ImageIcon,
  Eye,
  FileText,
} from 'lucide-react';

interface TransactionsPageProps {
  onOpenAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  onOpenAddTransaction,
  onEditTransaction,
}) => {
  const {
    accounts,
    categories,
    owners,
    getFilteredTransactions,
    deleteTransaction,
    formatCurrency,
  } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [selectedOwner, setSelectedOwner] = useState<string>('all');

  const [deletingTxId, setDeletingTxId] = useState<string | null>(null);
  const [viewingMemoTx, setViewingMemoTx] = useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    return getFilteredTransactions({
      type: selectedType,
      categoryId: selectedCategoryId === 'all' ? undefined : selectedCategoryId,
      accountId: selectedAccountId === 'all' ? undefined : selectedAccountId,
      ownerName: selectedOwner === 'all' ? undefined : selectedOwner,
      searchQuery,
    });
  }, [
    getFilteredTransactions,
    selectedType,
    selectedCategoryId,
    selectedAccountId,
    selectedOwner,
    searchQuery,
  ]);

  // Calculate filtered totals
  const filteredIncome = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }, [filteredTransactions]);

  const filteredExpenses = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }, [filteredTransactions]);

  const handleDeleteConfirm = () => {
    if (deletingTxId) {
      deleteTransaction(deletingTxId);
      setDeletingTxId(null);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedCategoryId('all');
    setSelectedAccountId('all');
    setSelectedOwner('all');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Title & Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ReceiptText className="w-5 h-5 text-emerald-600" />
            <span>Transaction History</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Full ledger view of all business income and expense entries
          </p>
        </div>

        <button
          onClick={onOpenAddTransaction}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* FILTERED SUMMARY BANNER */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-100 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">
              Filtered Income
            </p>
            <p className="text-lg font-extrabold text-emerald-700 mt-0.5">
              {formatCurrency(filteredIncome)}
            </p>
          </div>
          <TrendingUp className="w-5 h-5 text-emerald-600" />
        </div>

        <div className="p-3 bg-rose-50/70 rounded-xl border border-rose-100 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-rose-800 uppercase tracking-wider">
              Filtered Expenses
            </p>
            <p className="text-lg font-extrabold text-rose-600 mt-0.5">
              {formatCurrency(filteredExpenses)}
            </p>
          </div>
          <TrendingDown className="w-5 h-5 text-rose-600" />
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              Net Flow
            </p>
            <p
              className={`text-lg font-extrabold mt-0.5 ${
                filteredIncome - filteredExpenses >= 0
                  ? 'text-slate-900'
                  : 'text-rose-600'
              }`}
            >
              {formatCurrency(filteredIncome - filteredExpenses)}
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400 bg-white px-2 py-1 rounded">
            {filteredTransactions.length} Txs
          </span>
        </div>
      </div>

      {/* FILTERS & SEARCH TOOLBAR */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by note, category, account name, amount or owner..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dropdown Filters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:outline-none"
          >
            <option value="all">All Types (Income & Expense)</option>
            <option value="expense">Expense Only (-)</option>
            <option value="income">Income Only (+)</option>
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.type})
              </option>
            ))}
          </select>

          {/* Account Filter */}
          <select
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:outline-none"
          >
            <option value="all">All Accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          {/* Owner Tag Filter */}
          <select
            value={selectedOwner}
            onChange={(e) => setSelectedOwner(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:outline-none"
          >
            <option value="all">All Owners</option>
            <option value="unassigned">General Business (No Tag)</option>
            {owners.map((o) => (
              <option key={o.id} value={o.name}>
                {o.name}
              </option>
            ))}
          </select>
        </div>

        {(searchQuery ||
          selectedType !== 'all' ||
          selectedCategoryId !== 'all' ||
          selectedAccountId !== 'all' ||
          selectedOwner !== 'all') && (
          <div className="flex justify-end pt-1">
            <button
              onClick={clearFilters}
              className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Active Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* TRANSACTIONS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-sm">
            <ReceiptText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-600">No transactions match your search criteria</p>
            <p className="text-xs text-slate-400 mt-1">
              Try adjusting your filter parameters or search term.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Account</th>
                  <th className="py-3.5 px-4">Owner Tag</th>
                  <th className="py-3.5 px-4">Note / Memo</th>
                  <th className="py-3.5 px-4 text-right">Amount (৳)</th>
                  <th className="py-3.5 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTransactions.map((tx) => {
                  const cat = categories.find((c) => c.id === tx.categoryId);
                  const acc = accounts.find((a) => a.id === tx.accountId);
                  const isExpense = tx.type === 'expense';

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-slate-700 whitespace-nowrap">
                        {tx.date}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                            isExpense
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {isExpense ? 'Expense' : 'Income'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {cat?.name || 'Unknown'}
                        <span className="block text-[10px] font-normal text-slate-400">
                          {cat?.group}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-medium text-slate-700 whitespace-nowrap">
                        {acc?.name || 'Unknown'}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {tx.ownerName ? (
                          <span className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded text-[10px]">
                            {tx.ownerName}
                          </span>
                        ) : (
                          <span className="text-slate-300 text-[10px]">&mdash;</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600 max-w-xs">
                        <div className="flex flex-col gap-1">
                          <span>{tx.note || <span className="text-slate-300 italic">No note</span>}</span>
                          {tx.memoUrl && (
                            <button
                              onClick={() => setViewingMemoTx(tx)}
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[10px] w-fit border border-emerald-200/80 transition-colors cursor-pointer"
                            >
                              <ImageIcon className="w-3 h-3 text-emerald-600" />
                              <span>View Bill/Memo</span>
                            </button>
                          )}
                        </div>
                      </td>

                      <td
                        className={`py-3.5 px-4 text-right font-extrabold whitespace-nowrap text-sm ${
                          isExpense ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {isExpense ? '-' : '+'} {formatCurrency(tx.amount)}
                      </td>

                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onEditTransaction(tx)}
                            title="Edit transaction"
                            className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingTxId(tx.id)}
                            title="Delete transaction"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deletingTxId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full border border-slate-200 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Delete Entry?</h3>
            <p className="text-xs text-slate-500">
              Are you sure you want to permanently delete this transaction? Account balances will recalculate automatically.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingTxId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bill / Memo Attachment Inspector Modal */}
      {viewingMemoTx && viewingMemoTx.memoUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Attached Bill / Memo Inspection
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    File: {viewingMemoTx.memoFileName || 'Compressed_Memo.jpg'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewingMemoTx(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Image Container */}
              <div className="bg-slate-950 rounded-xl overflow-hidden p-2 flex items-center justify-center max-h-[60vh]">
                <img
                  src={viewingMemoTx.memoUrl}
                  alt="Bill or Receipt Memo"
                  className="max-h-[55vh] w-auto object-contain rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Transaction Context Footer */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 text-xs">
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-slate-500">Transaction Details</span>
                  <span className="font-mono text-slate-900">{viewingMemoTx.date}</span>
                </div>
                <div className="flex items-center justify-between text-slate-800">
                  <span>
                    Amount: <strong className="text-emerald-700">{formatCurrency(viewingMemoTx.amount)}</strong>
                  </span>
                  <span>
                    Note: <span className="font-mono">{viewingMemoTx.note || 'N/A'}</span>
                  </span>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setViewingMemoTx(null)}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
