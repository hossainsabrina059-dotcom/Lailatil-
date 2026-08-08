import React, { useState } from 'react';
import { useData, AppTheme } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Category, Account } from '../types';
import {
  Settings as SettingsIcon,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Tag,
  CreditCard,
  User,
  Shield,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertTriangle,
  Palette,
  Sparkles,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    accounts,
    addAccount,
    updateAccount,
    deleteAccount,
    owners,
    addOwner,
    deleteOwner,
    resetToDefaults,
    formatCurrency,
    theme,
    setTheme,
  } = useData();

  const {
    username,
    updateCredentials,
    autoLogoutMinutes,
    setAutoLogoutMinutes,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<
    'categories' | 'accounts' | 'owners' | 'theme' | 'security' | 'database'
  >('categories');

  // Category State
  const [newCatName, setNewCatName] = useState('');
  const [newCatGroup, setNewCatGroup] = useState('Home');
  const [customCatGroup, setCustomCatGroup] = useState('');
  const [newCatType, setNewCatType] = useState<'income' | 'expense'>('expense');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatGroup, setEditCatGroup] = useState('');

  // Account State
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState<'bank' | 'cash' | 'mobile_wallet'>('bank');
  const [newAccBalance, setNewAccBalance] = useState('');
  const [newAccNumber, setNewAccNumber] = useState('');
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [editAccName, setEditAccName] = useState('');
  const [editAccBalance, setEditAccBalance] = useState('');

  // Owner State
  const [newOwnerName, setNewOwnerName] = useState('');

  // Security State
  const [newUsername, setNewUsername] = useState(username);
  const [newPassword, setNewPassword] = useState('');
  const [secSuccess, setSecSuccess] = useState('');

  // Notifications
  const [feedback, setFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  // Add Category Handler
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const finalGroup = newCatGroup === 'Custom' ? customCatGroup.trim() : newCatGroup;
    if (!finalGroup) {
      alert('Please specify a category group');
      return;
    }

    addCategory({
      name: newCatName.trim(),
      group: finalGroup,
      type: newCatType,
    });

    setNewCatName('');
    showFeedback('Category added successfully');
  };

  const handleStartEditCat = (cat: Category) => {
    setEditingCatId(cat.id);
    setEditCatName(cat.name);
    setEditCatGroup(cat.group);
  };

  const handleSaveEditCat = (catId: string) => {
    if (!editCatName.trim()) return;
    updateCategory(catId, {
      name: editCatName.trim(),
      group: editCatGroup.trim() || 'Others',
    });
    setEditingCatId(null);
    showFeedback('Category updated');
  };

  const handleDeleteCat = (id: string) => {
    const success = deleteCategory(id);
    if (!success) {
      alert('Cannot delete category because it has recorded transactions.');
    } else {
      showFeedback('Category removed');
    }
  };

  // Add Account Handler
  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;
    const bal = parseFloat(newAccBalance) || 0;

    addAccount({
      name: newAccName.trim(),
      type: newAccType,
      initialBalance: bal,
      accountNumber: newAccNumber.trim() || undefined,
    });

    setNewAccName('');
    setNewAccBalance('');
    setNewAccNumber('');
    showFeedback('Account created');
  };

  const handleDeleteAcc = (id: string) => {
    const success = deleteAccount(id);
    if (!success) {
      alert('Cannot delete account because it has active transactions or transfers.');
    } else {
      showFeedback('Account deleted');
    }
  };

  // Add Owner Handler
  const handleAddOwner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOwnerName.trim()) return;
    addOwner(newOwnerName.trim());
    setNewOwnerName('');
    showFeedback('Owner added');
  };

  // Security Save Handler
  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;
    const updated = updateCredentials(newUsername, newPassword);
    if (updated) {
      setSecSuccess('Login credentials updated successfully!');
      setNewPassword('');
      setTimeout(() => setSecSuccess(''), 4000);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-emerald-600" />
          <span>Settings & Configuration</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage categories, accounts, owner tags, and admin login security
        </p>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {/* TABS HEADER */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'categories'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>Categories ({categories.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('accounts')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'accounts'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Accounts ({accounts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('owners')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'owners'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Owner Tags ({owners.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('theme')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'theme'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>App Theme</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'security'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security & Credentials</span>
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'database'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Database & Reset</span>
        </button>
      </div>

      {/* 1. CATEGORIES MANAGEMENT */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Category Form */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs h-fit space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Add New Category</span>
            </h3>

            <form onSubmit={handleAddCategory} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Office Rent or Social Ads"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Transaction Type
                </label>
                <select
                  value={newCatType}
                  onChange={(e) => setNewCatType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none"
                >
                  <option value="expense">Expense (-)</option>
                  <option value="income">Income (+)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Group / Classification
                </label>
                <select
                  value={newCatGroup}
                  onChange={(e) => setNewCatGroup(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none"
                >
                  <option value="Income">Income</option>
                  <option value="Home">Home</option>
                  <option value="Raw materials">Raw materials</option>
                  <option value="Delivery & Logistics">Delivery & Logistics</option>
                  <option value="Others">Others</option>
                  <option value="Custom">+ Custom Group...</option>
                </select>
              </div>

              {newCatGroup === 'Custom' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                    Custom Group Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter custom group"
                    value={customCatGroup}
                    onChange={(e) => setCustomCatGroup(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Create Category
              </button>
            </form>
          </div>

          {/* Categories List */}
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Existing Categories
            </h3>

            <div className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/60 px-2 rounded-xl transition-colors"
                >
                  {editingCatId === cat.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={editCatName}
                        onChange={(e) => setEditCatName(e.target.value)}
                        className="px-2 py-1 border border-slate-200 rounded text-xs font-medium flex-1"
                      />
                      <input
                        type="text"
                        value={editCatGroup}
                        onChange={(e) => setEditCatGroup(e.target.value)}
                        className="px-2 py-1 border border-slate-200 rounded text-xs font-medium w-32"
                      />
                      <button
                        onClick={() => handleSaveEditCat(cat.id)}
                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingCatId(null)}
                        className="p-1 text-slate-400 hover:bg-slate-100 rounded"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                          <span>{cat.name}</span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              cat.type === 'expense'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {cat.type}
                          </span>
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Group: {cat.group}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleStartEditCat(cat)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 rounded"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCat(cat.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. ACCOUNTS MANAGEMENT */}
      {activeTab === 'accounts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs h-fit space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Add New Account</span>
            </h3>

            <form onSubmit={handleAddAccount} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Account Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., City Bank or Rocket"
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Account Type
                </label>
                <select
                  value={newAccType}
                  onChange={(e) => setNewAccType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                >
                  <option value="bank">Bank Account</option>
                  <option value="cash">Cash / Petty Cash</option>
                  <option value="mobile_wallet">Mobile Wallet (Bkash/Nagad)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Initial Balance (৳ Taka)
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={newAccBalance}
                  onChange={(e) => setNewAccBalance(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Account / Mobile Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., 017xxxxxxxx"
                  value={newAccNumber}
                  onChange={(e) => setNewAccNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Create Account
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Active Accounts
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 flex items-center justify-between"
                >
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{acc.name}</h4>
                    <p className="text-xs text-slate-500 capitalize">
                      {acc.type.replace('_', ' ')}
                      {acc.accountNumber && ` • ${acc.accountNumber}`}
                    </p>
                    <p className="text-[11px] font-medium text-slate-400 mt-1">
                      Initial Opening: {formatCurrency(acc.initialBalance)}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteAcc(acc.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. OWNER TAGS MANAGEMENT */}
      {activeTab === 'owners' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs h-fit space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Add Owner / Partner Tag</span>
            </h3>

            <form onSubmit={handleAddOwner} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Owner / Stakeholder Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Sabrina, Partner A, Family Draw"
                  value={newOwnerName}
                  onChange={(e) => setNewOwnerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Add Owner Tag
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Registered Owner Tags
            </h3>

            <div className="space-y-2">
              {owners.map((owner) => (
                <div
                  key={owner.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between"
                >
                  <span className="text-xs font-bold text-slate-800">{owner.name}</span>
                  <button
                    onClick={() => deleteOwner(owner.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. APP THEME SELECTION */}
      {activeTab === 'theme' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Palette className="w-5 h-5 text-emerald-600" />
              <span>Visual Theme & Color Palette</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose your preferred visual styling for the Lailatil Account Handler interface
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Emerald */}
            <div
              onClick={() => {
                setTheme('emerald');
                showFeedback('Theme switched to Royal Emerald Gold');
              }}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative ${
                theme === 'emerald'
                  ? 'border-emerald-600 ring-2 ring-emerald-600/20 bg-emerald-50/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="h-10 rounded-xl bg-emerald-950 p-2 flex items-center justify-between mb-3">
                <div className="w-5 h-5 rounded-lg bg-amber-400 font-black text-[10px] text-emerald-950 flex items-center justify-center">
                  L
                </div>
                <div className="w-12 h-2 rounded bg-emerald-700"></div>
              </div>
              <h4 className="text-xs font-bold text-slate-900">Royal Emerald Gold</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Classic Lailatil corporate emerald with rich amber highlights
              </p>
              {theme === 'emerald' && (
                <span className="absolute top-3 right-3 text-emerald-600 font-bold text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Active
                </span>
              )}
            </div>

            {/* Rose */}
            <div
              onClick={() => {
                setTheme('rose');
                showFeedback("Theme switched to Ammu's Soft Rose Gold");
              }}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative ${
                theme === 'rose'
                  ? 'border-rose-600 ring-2 ring-rose-600/20 bg-rose-50/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="h-10 rounded-xl bg-rose-950 p-2 flex items-center justify-between mb-3">
                <div className="w-5 h-5 rounded-lg bg-amber-300 font-black text-[10px] text-rose-950 flex items-center justify-center">
                  L
                </div>
                <div className="w-12 h-2 rounded bg-rose-700"></div>
              </div>
              <h4 className="text-xs font-bold text-slate-900">Ammu's Rose Gold</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Soft elegant rose wine header with gentle warm accents
              </p>
              {theme === 'rose' && (
                <span className="absolute top-3 right-3 text-rose-600 font-bold text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Active
                </span>
              )}
            </div>

            {/* Amber */}
            <div
              onClick={() => {
                setTheme('amber');
                showFeedback('Theme switched to Warm Teak & Amber');
              }}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative ${
                theme === 'amber'
                  ? 'border-amber-600 ring-2 ring-amber-600/20 bg-amber-50/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="h-10 rounded-xl bg-amber-950 p-2 flex items-center justify-between mb-3">
                <div className="w-5 h-5 rounded-lg bg-yellow-400 font-black text-[10px] text-amber-950 flex items-center justify-center">
                  L
                </div>
                <div className="w-12 h-2 rounded bg-amber-700"></div>
              </div>
              <h4 className="text-xs font-bold text-slate-900">Warm Teak & Amber</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Cozy golden amber wood tones with rich contrast
              </p>
              {theme === 'amber' && (
                <span className="absolute top-3 right-3 text-amber-600 font-bold text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Active
                </span>
              )}
            </div>

            {/* Slate */}
            <div
              onClick={() => {
                setTheme('slate');
                showFeedback('Theme switched to Midnight Royal Navy');
              }}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative ${
                theme === 'slate'
                  ? 'border-indigo-600 ring-2 ring-indigo-600/20 bg-slate-50'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="h-10 rounded-xl bg-slate-950 p-2 flex items-center justify-between mb-3">
                <div className="w-5 h-5 rounded-lg bg-indigo-400 font-black text-[10px] text-slate-950 flex items-center justify-center">
                  L
                </div>
                <div className="w-12 h-2 rounded bg-indigo-700"></div>
              </div>
              <h4 className="text-xs font-bold text-slate-900">Midnight Royal Navy</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Modern deep navy slate header with royal blue badges
              </p>
              {theme === 'slate' && (
                <span className="absolute top-3 right-3 text-indigo-600 font-bold text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Active
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. SECURITY & CREDENTIALS */}
      {activeTab === 'security' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs max-w-xl space-y-5">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
            Change Login Credentials & Session
          </h3>

          {secSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{secSuccess}</span>
            </div>
          )}

          <form onSubmit={handleSaveSecurity} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Admin Username
              </label>
              <input
                type="text"
                required
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                New Password (leave blank to keep existing password)
              </label>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Inactivity Auto-Logout Timeout
              </label>
              <select
                value={autoLogoutMinutes}
                onChange={(e) => setAutoLogoutMinutes(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none"
              >
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
                <option value={60}>60 Minutes</option>
                <option value={0}>Disabled (Stay logged in)</option>
              </select>
            </div>

            <button
              type="submit"
              className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Security Settings</span>
            </button>
          </form>
        </div>
      )}

      {/* 5. DATABASE & RESET */}
      {activeTab === 'database' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs max-w-xl space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <span>Reset Data to Default Seeds</span>
          </h3>

          <p className="text-xs text-slate-500 leading-relaxed">
            Restores the app to initial default accounts, default categories, and sample FY24–25 transactions.
          </p>

          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all accounts, categories, and transactions to default sample state?')) {
                resetToDefaults();
                showFeedback('Database reset to defaults.');
              }
            }}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset All Data</span>
          </button>
        </div>
      )}
    </div>
  );
};
