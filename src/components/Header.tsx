import React, { useState } from 'react';
import {
  Menu,
  Calendar,
  ChevronDown,
  Plus,
  ArrowLeftRight,
  Filter,
  X,
  Check,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { DateFilter } from '../types';

interface HeaderProps {
  title: string;
  onOpenMobileSidebar: () => void;
  onOpenAddTransaction: () => void;
  onOpenAddTransfer: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onOpenMobileSidebar,
  onOpenAddTransaction,
  onOpenAddTransfer,
}) => {
  const { dateFilter, setDateFilter } = useData();
  const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);
  const [customStart, setCustomStart] = useState(dateFilter.startDate || '');
  const [customEnd, setCustomEnd] = useState(dateFilter.endDate || '');

  const datePresets: Array<{ id: DateFilter['type']; label: string }> = [
    { id: 'this_month', label: 'This Month' },
    { id: 'today', label: 'Today' },
    { id: 'this_week', label: 'This Week' },
    { id: 'this_year', label: 'This Year' },
    { id: 'fy24_25', label: 'FY 2024–2025' },
    { id: 'all', label: 'All Time' },
    { id: 'custom', label: 'Custom Range' },
  ];

  const handleSelectPreset = (type: DateFilter['type']) => {
    if (type === 'custom') {
      setDateFilter({
        type: 'custom',
        startDate: customStart || new Date().toISOString().split('T')[0],
        endDate: customEnd || new Date().toISOString().split('T')[0],
      });
    } else {
      setDateFilter({ type });
      setIsDateMenuOpen(false);
    }
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    setDateFilter({
      type: 'custom',
      startDate: customStart,
      endDate: customEnd,
    });
    setIsDateMenuOpen(false);
  };

  const getDateFilterLabel = () => {
    switch (dateFilter.type) {
      case 'today':
        return 'Today';
      case 'this_week':
        return 'This Week';
      case 'this_month':
        return 'This Month';
      case 'this_year':
        return 'This Year';
      case 'fy24_25':
        return 'FY 24–25';
      case 'all':
        return 'All Time';
      case 'custom':
        if (dateFilter.startDate && dateFilter.endDate) {
          return `${dateFilter.startDate} to ${dateFilter.endDate}`;
        }
        return 'Custom Range';
      default:
        return 'Filter Date';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 h-16 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-lg lg:text-xl font-bold text-slate-900 tracking-tight">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-2 lg:gap-3">
        {/* Date Filter Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDateMenuOpen(!isDateMenuOpen)}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs lg:text-sm font-medium rounded-lg transition-colors border border-slate-200/60 cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline font-semibold">Date:</span>
            <span>{getDateFilterLabel()}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isDateMenuOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5" /> Date Range Filter
                </span>
                <button
                  onClick={() => setIsDateMenuOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                {datePresets.map((preset) => {
                  const isSelected = dateFilter.type === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 text-emerald-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{preset.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>

              {/* Custom Range Inputs */}
              {dateFilter.type === 'custom' && (
                <form
                  onSubmit={handleApplyCustom}
                  className="mt-3 pt-3 border-t border-slate-100 space-y-2"
                >
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full mt-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-md shadow-2xs transition-colors"
                  >
                    Apply Custom Range
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Quick Action Buttons */}
        <button
          onClick={onOpenAddTransfer}
          title="Transfer between accounts"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs lg:text-sm font-medium rounded-lg transition-colors border border-slate-200/60 cursor-pointer"
        >
          <ArrowLeftRight className="w-3.5 h-3.5 text-blue-600" />
          <span>Transfer</span>
        </button>

        <button
          onClick={onOpenAddTransaction}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs lg:text-sm font-medium rounded-lg transition-colors shadow-2xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Entry</span>
        </button>
      </div>
    </header>
  );
};
