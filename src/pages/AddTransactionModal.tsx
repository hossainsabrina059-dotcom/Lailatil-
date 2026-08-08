import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Transaction, TransactionType } from '../types';
import { X, Plus, Check, Calendar, Tag, CreditCard, User, FileText, Upload, Image as ImageIcon, Trash2, ShieldCheck } from 'lucide-react';
import { compressImage, CompressionResult } from '../utils/imageCompressor';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTransaction?: Transaction | null;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  editingTransaction,
}) => {
  const {
    accounts,
    categories,
    owners,
    addTransaction,
    updateTransaction,
    formatCurrency,
  } = useData();

  const [type, setType] = useState<TransactionType>('expense');
  const [date, setDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [categoryId, setCategoryId] = useState<string>('');
  const [accountId, setAccountId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [ownerName, setOwnerName] = useState<string>('');
  const [keepOpen, setKeepOpen] = useState<boolean>(false);
  const [successNotice, setSuccessNotice] = useState<string>('');

  // Memo / Bill attachment state
  const [memoDataUrl, setMemoDataUrl] = useState<string | undefined>(undefined);
  const [memoFileName, setMemoFileName] = useState<string | undefined>(undefined);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [compressionStats, setCompressionStats] = useState<{ origKb: number; compKb: number } | null>(null);

  // Pre-fill if editing
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setDate(editingTransaction.date);
      setCategoryId(editingTransaction.categoryId);
      setAccountId(editingTransaction.accountId);
      setAmount(editingTransaction.amount.toString());
      setNote(editingTransaction.note || '');
      setOwnerName(editingTransaction.ownerName || '');
      setMemoDataUrl(editingTransaction.memoUrl);
      setMemoFileName(editingTransaction.memoFileName);
      setCompressionStats(null);
    } else {
      // Default selections for new transaction
      setDate(new Date().toISOString().split('T')[0]);
      setAmount('');
      setNote('');
      setOwnerName('');
      setSuccessNotice('');
      setMemoDataUrl(undefined);
      setMemoFileName(undefined);
      setCompressionStats(null);

      // Auto-select first matching category
      const defaultCat = categories.find((c) => c.type === 'expense');
      if (defaultCat) setCategoryId(defaultCat.id);

      if (accounts.length > 0) setAccountId(accounts[0].id);
    }
  }, [editingTransaction, isOpen, categories, accounts]);

  // Handle memo photo upload with client-side compression
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressing(true);
      const res: CompressionResult = await compressImage(file, 1000, 0.75);
      setMemoDataUrl(res.dataUrl);
      setMemoFileName(res.fileName);
      setCompressionStats({ origKb: res.originalSizeKb, compKb: res.compressedSizeKb });
    } catch (err) {
      alert('Failed to compress image file. Please upload a valid JPG or PNG image.');
    } finally {
      setIsCompressing(false);
    }
  };

  const removeMemo = () => {
    setMemoDataUrl(undefined);
    setMemoFileName(undefined);
    setCompressionStats(null);
  };

  // Update category selection when switching Type
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const firstCat = categories.find((c) => c.type === newType);
    if (firstCat) {
      setCategoryId(firstCat.id);
    } else {
      setCategoryId('');
    }
  };

  if (!isOpen) return null;

  const filteredCategories = categories.filter((c) => c.type === type);

  // Group categories by Category Group
  const categoryGroups = Array.from(
    new Set(filteredCategories.map((c) => c.group))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    if (!categoryId) {
      alert('Please select a category');
      return;
    }
    if (!accountId) {
      alert('Please select an account');
      return;
    }

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, {
        date,
        type,
        categoryId,
        accountId,
        amount: parsedAmount,
        note: note.trim() || undefined,
        ownerName: ownerName.trim() || undefined,
        memoUrl: memoDataUrl,
        memoFileName: memoFileName,
      });
      onClose();
    } else {
      addTransaction({
        date,
        type,
        categoryId,
        accountId,
        amount: parsedAmount,
        note: note.trim() || undefined,
        ownerName: ownerName.trim() || undefined,
        memoUrl: memoDataUrl,
        memoFileName: memoFileName,
      });

      if (keepOpen) {
        setSuccessNotice(`Saved ${formatCurrency(parsedAmount)}! Ready for next entry.`);
        setAmount('');
        setNote('');
        setMemoDataUrl(undefined);
        setMemoFileName(undefined);
        setCompressionStats(null);
        setTimeout(() => setSuccessNotice(''), 3000);
      } else {
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            {editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Banner for continuous entry */}
        {successNotice && (
          <div className="px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{successNotice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Type Selector (Income / Expense) */}
          <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 px-4 rounded-lg font-semibold text-xs transition-all cursor-pointer ${
                type === 'expense'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Expense (-)
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-2 px-4 rounded-lg font-semibold text-xs transition-all cursor-pointer ${
                type === 'income'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Income (+)
            </button>
          </div>

          {/* Amount & Date Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Amount (৳ Taka) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">
                  ৳
                </span>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Date *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Category Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Category *
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none appearance-none"
              >
                <option value="" disabled>
                  Select Category
                </option>
                {categoryGroups.map((group) => (
                  <optgroup key={group} label={group}>
                    {filteredCategories
                      .filter((c) => c.group === group)
                      .map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>

          {/* Account Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Account *
            </label>
            <div className="relative">
              <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                required
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none appearance-none"
              >
                <option value="" disabled>
                  Select Account
                </option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Owner Tag (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Owner Tag (Optional)
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none appearance-none"
              >
                <option value="">None / General Business</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.name}>
                    {owner.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Tagging an owner allows exporting owner-specific expenses separately.
            </p>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Note / Description
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Bottle expense, raw materials batch #14, courier settlement"
                className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* Memo / Bill Photo Attachment with Compression */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Memo / Bill Receipt Photo (Auto-Compressed)
            </label>
            {memoDataUrl ? (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 overflow-hidden">
                  <img
                    src={memoDataUrl}
                    alt="Memo Receipt"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-300 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">
                      {memoFileName || 'Receipt_Memo.jpg'}
                    </p>
                    {compressionStats ? (
                      <p className="text-[10px] text-emerald-700 font-medium flex items-center gap-1 mt-0.5">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        <span>
                          Compressed: {compressionStats.origKb}KB → {compressionStats.compKb}KB (Saved{' '}
                          {Math.round(
                            ((compressionStats.origKb - compressionStats.compKb) /
                              compressionStats.origKb) *
                              100
                          )}
                          %)
                        </span>
                      </p>
                    ) : (
                      <p className="text-[10px] text-slate-500">Photo attached & ready</p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeMemo}
                  className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                  title="Remove memo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="w-full py-3 px-4 bg-slate-50 border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-emerald-50/20 transition-all group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isCompressing}
                  className="hidden"
                />
                <div className="flex items-center gap-2 text-slate-600 group-hover:text-emerald-700 font-semibold text-xs">
                  {isCompressing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                      <span>Compressing Photo for Server Efficiency...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-emerald-600" />
                      <span>Upload Bill / Memo Photo (Auto-Resized)</span>
                    </>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 mt-1 text-center">
                  Mobile camera photos (5MB+) are compressed down to ~100KB for lightweight storage.
                </p>
              </label>
            )}
          </div>

          {/* Continuous Batch Checkbox (for new transactions) */}
          {!editingTransaction && (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="keepOpen"
                checked={keepOpen}
                onChange={(e) => setKeepOpen(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <label htmlFor="keepOpen" className="text-xs font-medium text-slate-600 cursor-pointer">
                Keep open after saving for quick continuous entry
              </label>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingTransaction ? 'Update Entry' : 'Save Transaction'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
