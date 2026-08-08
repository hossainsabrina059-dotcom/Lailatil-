import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import {
  ArrowLeftRight,
  Plus,
  Trash2,
  Calendar,
  CreditCard,
  FileText,
  Search,
  CheckCircle2,
} from 'lucide-react';

interface TransfersPageProps {
  isOpenModal?: boolean;
  onCloseModal?: () => void;
}

export const TransfersPage: React.FC<TransfersPageProps> = () => {
  const {
    accounts,
    transfers,
    addTransfer,
    deleteTransfer,
    formatCurrency,
    calculatedAccountBalances,
    getFilteredTransfers,
  } = useData();

  const [fromAccountId, setFromAccountId] = useState<string>(accounts[0]?.id || '');
  const [toAccountId, setToAccountId] = useState<string>(accounts[1]?.id || '');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [note, setNote] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  const filteredTransfers = getFilteredTransfers({ searchQuery });

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Please enter a valid transfer amount');
      return;
    }
    if (fromAccountId === toAccountId) {
      alert('Source and destination accounts cannot be the same');
      return;
    }

    const sourceBal = calculatedAccountBalances[fromAccountId] || 0;
    if (parsedAmount > sourceBal) {
      if (!confirm(`Warning: Transfer amount (${formatCurrency(parsedAmount)}) exceeds current source account balance (${formatCurrency(sourceBal)}). Proceed anyway?`)) {
        return;
      }
    }

    addTransfer({
      fromAccountId,
      toAccountId,
      amount: parsedAmount,
      date,
      note: note.trim() || undefined,
    });

    setSuccessMsg(`Successfully transferred ${formatCurrency(parsedAmount)}!`);
    setAmount('');
    setNote('');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <ArrowLeftRight className="w-5 h-5 text-blue-600" />
          <span>Internal Account Transfers</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Transfer liquidity between your business accounts (e.g., Bkash → Cash). Internal transfers shift balances without affecting income or expense reports.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TRANSFER FORM CARD */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs h-fit">
          <h3 className="text-base font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-600" />
            <span>New Transfer</span>
          </h3>

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleTransferSubmit} className="space-y-4">
            {/* From Account */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                From Account (Source)
              </label>
              <select
                required
                value={fromAccountId}
                onChange={(e) => setFromAccountId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({formatCurrency(calculatedAccountBalances[acc.id] || 0)})
                  </option>
                ))}
              </select>
            </div>

            {/* To Account */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                To Account (Destination)
              </label>
              <select
                required
                value={toAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({formatCurrency(calculatedAccountBalances[acc.id] || 0)})
                  </option>
                ))}
              </select>
            </div>

            {/* Amount & Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Amount (৳)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Note */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Note / Purpose
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Cashed out Bkash to Cash drawer"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer mt-2"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>Execute Transfer</span>
            </button>
          </form>
        </div>

        {/* TRANSFER HISTORY LIST */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between gap-3">
              <h3 className="text-base font-bold text-slate-900">Transfer Logs</h3>
              <div className="relative w-48 sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search transfers..."
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>
            </div>

            {filteredTransfers.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-xs italic">
                No transfer entries recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredTransfers.map((tr) => {
                  const fromAcc = accounts.find((a) => a.id === tr.fromAccountId);
                  const toAcc = accounts.find((a) => a.id === tr.toAccountId);

                  return (
                    <div
                      key={tr.id}
                      className="p-4 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
                          ⇄
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{fromAcc?.name || 'Account'}</span>
                            <span className="text-slate-400 text-[10px]">➔</span>
                            <span className="text-emerald-700">{toAcc?.name || 'Account'}</span>
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {tr.date} {tr.note && ` &bull; "${tr.note}"`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-sm font-extrabold text-slate-900">
                          {formatCurrency(tr.amount)}
                        </span>
                        <button
                          onClick={() => {
                            if (confirm('Delete this transfer entry? Account balances will re-adjust.')) {
                              deleteTransfer(tr.id);
                            }
                          }}
                          title="Delete transfer"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
