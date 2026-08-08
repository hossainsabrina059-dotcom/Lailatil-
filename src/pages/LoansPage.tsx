import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Loan, LoanType } from '../types';
import {
  HandCoins,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  User,
  Building2,
  FileText,
  X,
  CreditCard,
  Percent,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const LoansPage: React.FC = () => {
  const { loans, accounts, addLoan, deleteLoan, addLoanPayment, deleteLoanPayment, formatCurrency } =
    useData();

  const [activeTab, setActiveTab] = useState<'all' | 'given_to_lailatil' | 'given_by_lailatil'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [payingLoanId, setPayingLoanId] = useState<string | null>(null);
  const [expandedLoanId, setExpandedLoanId] = useState<string | null>(null);

  // New Loan Form State
  const [loanTitle, setLoanTitle] = useState('');
  const [loanType, setLoanType] = useState<LoanType>('given_to_lailatil');
  const [partyName, setPartyName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');

  // Payment Form State
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().split('T')[0]);
  const [payAccountId, setPayAccountId] = useState(accounts[0]?.id || '');
  const [payNote, setPayNote] = useState('');

  const filteredLoans = loans.filter((l) => {
    if (activeTab === 'all') return true;
    return l.type === activeTab;
  });

  // Calculate high level summaries
  const loansGivenToLailatil = loans.filter((l) => l.type === 'given_to_lailatil');
  const loansGivenByLailatil = loans.filter((l) => l.type === 'given_by_lailatil');

  const totalBorrowed = loansGivenToLailatil.reduce((sum, l) => sum + Number(l.totalAmount || 0), 0);
  const totalBorrowedRepaid = loansGivenToLailatil.reduce(
    (sum, l) => sum + l.payments.reduce((pSum, p) => pSum + Number(p.amount || 0), 0),
    0
  );
  const totalBorrowedOutstanding = totalBorrowed - totalBorrowedRepaid;

  const totalLent = loansGivenByLailatil.reduce((sum, l) => sum + Number(l.totalAmount || 0), 0);
  const totalLentRecovered = loansGivenByLailatil.reduce(
    (sum, l) => sum + l.payments.reduce((pSum, p) => pSum + Number(p.amount || 0), 0),
    0
  );
  const totalLentOutstanding = totalLent - totalLentRecovered;

  const handleCreateLoan = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(totalAmount);
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid total loan amount');
      return;
    }
    if (!partyName.trim()) {
      alert('Please enter the lender/borrower party name');
      return;
    }

    addLoan({
      title: loanTitle.trim() || `${partyName} Loan`,
      type: loanType,
      partyName: partyName.trim(),
      totalAmount: amt,
      startDate,
      dueDate: dueDate || undefined,
      note: note.trim() || undefined,
    });

    setIsAddModalOpen(false);
    setLoanTitle('');
    setPartyName('');
    setTotalAmount('');
    setNote('');
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingLoanId) return;

    const amt = parseFloat(payAmount);
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }
    if (!payAccountId) {
      alert('Please select an account for this payment');
      return;
    }

    addLoanPayment(payingLoanId, {
      date: payDate,
      amount: amt,
      accountId: payAccountId,
      note: payNote.trim() || undefined,
    });

    setPayingLoanId(null);
    setPayAmount('');
    setPayNote('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <HandCoins className="w-6 h-6 text-emerald-600" />
            <span>Loans & Borrowing Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track loans given to Lailatil (Liabilities) and loans given by Lailatil (Assets/Lent) with installment history
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Loan</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Borrowed */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Loans Given To Lailatil
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">{formatCurrency(totalBorrowed)}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Borrowed from lenders / banks ({loansGivenToLailatil.length} loans)
          </p>
        </div>

        {/* Outstanding Borrowed */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Remaining Payable
            </span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-600">
            {formatCurrency(totalBorrowedOutstanding)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Repaid: <span className="font-bold text-emerald-600">{formatCurrency(totalBorrowedRepaid)}</span>
          </p>
        </div>

        {/* Total Lent */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Loans Given By Lailatil
            </span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">{formatCurrency(totalLent)}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Lent out to partners / borrowers ({loansGivenByLailatil.length} loans)
          </p>
        </div>

        {/* Outstanding Lent */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Remaining Receivable
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-600">
            {formatCurrency(totalLentOutstanding)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Collected: <span className="font-bold text-emerald-600">{formatCurrency(totalLentRecovered)}</span>
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 font-bold text-xs rounded-xl transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Loans ({loans.length})
        </button>
        <button
          onClick={() => setActiveTab('given_to_lailatil')}
          className={`px-4 py-2 font-bold text-xs rounded-xl transition-all cursor-pointer ${
            activeTab === 'given_to_lailatil'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Loans Given To Lailatil (Borrowed)
        </button>
        <button
          onClick={() => setActiveTab('given_by_lailatil')}
          className={`px-4 py-2 font-bold text-xs rounded-xl transition-all cursor-pointer ${
            activeTab === 'given_by_lailatil'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Loans Given By Lailatil (Lent)
        </button>
      </div>

      {/* Loans List */}
      <div className="space-y-4">
        {filteredLoans.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80">
            <HandCoins className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No Loans Recorded</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Click 'Record New Loan' above to add any money borrowed by Lailatil or lent out to others.
            </p>
          </div>
        ) : (
          filteredLoans.map((loan) => {
            const isGivenTo = loan.type === 'given_to_lailatil';
            const paidTotal = loan.payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
            const remaining = loan.totalAmount - paidTotal;
            const progressPct = Math.min(100, Math.round((paidTotal / loan.totalAmount) * 100));
            const isExpanded = expandedLoanId === loan.id;

            return (
              <div
                key={loan.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden transition-all"
              >
                {/* Main Card Row */}
                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`p-3 rounded-2xl shrink-0 ${
                        isGivenTo
                          ? 'bg-amber-100/80 text-amber-800'
                          : 'bg-blue-100/80 text-blue-800'
                      }`}
                    >
                      {isGivenTo ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isGivenTo
                              ? 'bg-amber-50 text-amber-800 border border-amber-200/60'
                              : 'bg-blue-50 text-blue-800 border border-blue-200/60'
                          }`}
                        >
                          {isGivenTo ? 'Given To Lailatil (Liability)' : 'Given By Lailatil (Lent Asset)'}
                        </span>

                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            loan.status === 'repaid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : loan.status === 'partial'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {loan.status}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 mt-1 truncate">
                        {loan.title}
                      </h3>

                      <p className="text-xs text-slate-500 font-medium flex items-center gap-3 mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          Party: <strong className="text-slate-800">{loan.partyName}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Start: {loan.startDate}
                        </span>
                        {loan.dueDate && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Due: {loan.dueDate}
                          </span>
                        )}
                      </p>

                      {loan.note && (
                        <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg mt-2 font-mono">
                          {loan.note}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Financial Metrics & Installments */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100 shrink-0">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Total Principal</p>
                      <p className="text-lg font-black text-slate-900">
                        {formatCurrency(loan.totalAmount)}
                      </p>
                      <div className="w-32 bg-slate-100 h-2 rounded-full overflow-hidden mt-1.5">
                        <div
                          className={`h-full ${
                            loan.status === 'repaid' ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        ></div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-semibold mt-1">
                        {paidTotal >= loan.totalAmount ? (
                          <span className="text-emerald-600 font-bold">100% Repaid</span>
                        ) : (
                          <span>
                            Remaining: <strong className="text-rose-600">{formatCurrency(remaining)}</strong> ({progressPct}% paid)
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {loan.status !== 'repaid' && (
                        <button
                          onClick={() => setPayingLoanId(loan.id)}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Pay Installment</span>
                        </button>
                      )}

                      <button
                        onClick={() =>
                          setExpandedLoanId(isExpanded ? null : loan.id)
                        }
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1"
                      >
                        <span>History ({loan.payments.length})</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this loan record?')) {
                            deleteLoan(loan.id);
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors"
                        title="Delete loan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Payment History Drawer */}
                {isExpanded && (
                  <div className="bg-slate-50 border-t border-slate-200/80 p-5 space-y-3 animate-in fade-in duration-150">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                      <span>Installment Repayment History</span>
                    </h4>

                    {loan.payments.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">
                        No installments recorded yet. Click 'Pay Installment' above to record a repayment.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-200/60 bg-white rounded-xl border border-slate-200/80 overflow-hidden">
                        {loan.payments.map((p) => {
                          const acc = accounts.find((a) => a.id === p.accountId);
                          return (
                            <div
                              key={p.id}
                              className="p-3 flex items-center justify-between text-xs hover:bg-slate-50/80 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-bold">
                                  <CheckCircle2 className="w-4 h-4" />
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900">
                                    {formatCurrency(p.amount)}
                                  </p>
                                  <p className="text-[10px] text-slate-500">
                                    Date: {p.date} • Account: {acc?.name || 'Cash/Bank'}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                {p.note && (
                                  <span className="text-slate-600 text-[11px] bg-slate-100 px-2 py-0.5 rounded font-mono">
                                    {p.note}
                                  </span>
                                )}
                                <button
                                  onClick={() => deleteLoanPayment(loan.id, p.id)}
                                  className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                                  title="Delete payment"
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
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Record New Loan Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Record New Loan</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLoan} className="p-6 space-y-4">
              {/* Type Switcher */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Loan Direction *
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setLoanType('given_to_lailatil')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      loanType === 'given_to_lailatil'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Given To Lailatil (Borrowed)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoanType('given_by_lailatil')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      loanType === 'given_by_lailatil'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Given By Lailatil (Lent Out)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Party Name (Lender or Borrower) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Al Arafah Bank, Rahman Traders, Friend Name"
                  value={partyName}
                  onChange={(e) => setPartyName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Loan Title / Purpose
                </label>
                <input
                  type="text"
                  placeholder="e.g. Oil machine purchase equipment loan"
                  value={loanTitle}
                  onChange={(e) => setLoanTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Total Amount (৳) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Due Date (Optional)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Notes / Terms
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Monthly installment 25,000 taka"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Save Loan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Installment Modal */}
      {payingLoanId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Record Installment Payment</h3>
              <button
                onClick={() => setPayingLoanId(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Installment Amount (৳) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Account Used *
                </label>
                <select
                  required
                  value={payAccountId}
                  onChange={(e) => setPayAccountId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Payment Date *
                </label>
                <input
                  type="date"
                  required
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Reference Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bank slip #9823 or Bkash cashout"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPayingLoanId(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Submit Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
