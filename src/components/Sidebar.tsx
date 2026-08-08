import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  ReceiptText,
  ArrowLeftRight,
  Settings,
  FileSpreadsheet,
  UploadCloud,
  LogOut,
  ShieldCheck,
  ChevronRight,
  X,
  Palette,
  Scale,
  HandCoins,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export type ActiveTab =
  | 'dashboard'
  | 'transactions'
  | 'income_vs_expense'
  | 'loans'
  | 'transfers'
  | 'settings'
  | 'reports'
  | 'import';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenAddTransaction: () => void;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddTransaction,
  isOpenMobile,
  setIsOpenMobile,
}) => {
  const { username, logout, autoLogoutMinutes } = useAuth();
  const { theme } = useData();

  const themeStyles = {
    emerald: {
      header: 'bg-emerald-950 text-white border-emerald-900/10',
      logo: 'from-amber-400 to-emerald-500 text-emerald-950 ring-amber-300/40',
      button: 'bg-emerald-700 hover:bg-emerald-800 text-white',
      buttonIcon: 'text-amber-300',
      activeTab: 'bg-emerald-50/80 text-emerald-900 font-bold border-emerald-200/80',
      activeIcon: 'text-emerald-700',
      activeChevron: 'text-amber-600',
    },
    rose: {
      header: 'bg-rose-950 text-white border-rose-900/10',
      logo: 'from-amber-300 to-rose-400 text-rose-950 ring-rose-300/40',
      button: 'bg-rose-700 hover:bg-rose-800 text-white',
      buttonIcon: 'text-amber-200',
      activeTab: 'bg-rose-50/80 text-rose-900 font-bold border-rose-200/80',
      activeIcon: 'text-rose-700',
      activeChevron: 'text-rose-500',
    },
    amber: {
      header: 'bg-amber-950 text-white border-amber-900/10',
      logo: 'from-amber-300 to-yellow-500 text-amber-950 ring-amber-300/40',
      button: 'bg-amber-700 hover:bg-amber-800 text-white',
      buttonIcon: 'text-yellow-200',
      activeTab: 'bg-amber-50/80 text-amber-900 font-bold border-amber-200/80',
      activeIcon: 'text-amber-700',
      activeChevron: 'text-amber-600',
    },
    slate: {
      header: 'bg-slate-950 text-white border-slate-800',
      logo: 'from-blue-400 to-indigo-500 text-slate-950 ring-indigo-300/40',
      button: 'bg-slate-800 hover:bg-slate-900 text-white',
      buttonIcon: 'text-indigo-300',
      activeTab: 'bg-slate-100 text-indigo-900 font-bold border-slate-300',
      activeIcon: 'text-indigo-700',
      activeChevron: 'text-indigo-600',
    },
  };

  const currentTheme = themeStyles[theme] || themeStyles.emerald;

  const navItems = [
    { id: 'dashboard' as ActiveTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions' as ActiveTab, label: 'Transactions', icon: ReceiptText },
    { id: 'income_vs_expense' as ActiveTab, label: 'Income vs Expenditure', icon: Scale },
    { id: 'loans' as ActiveTab, label: 'Loans & Borrowing', icon: HandCoins },
    { id: 'transfers' as ActiveTab, label: 'Account Transfers', icon: ArrowLeftRight },
    { id: 'reports' as ActiveTab, label: 'Reports & Export', icon: FileSpreadsheet },
    { id: 'import' as ActiveTab, label: 'Historical Batch Import', icon: UploadCloud },
    { id: 'settings' as ActiveTab, label: 'Settings & Themes', icon: Settings },
  ];

  const handleNavClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsOpenMobile(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setIsOpenMobile(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header / Brand */}
        <div>
          <div className={`h-16 px-5 flex items-center justify-between border-b ${currentTheme.header}`}>
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl bg-gradient-to-br ${currentTheme.logo} flex items-center justify-center font-black text-lg shadow-md ring-2`}
              >
                L
              </div>
              <div>
                <h1 className="font-bold text-white text-base leading-tight tracking-wide">
                  Lailatil
                </h1>
                <p className="text-[11px] opacity-80 font-medium">Account Handler</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpenMobile(false)}
              className="lg:hidden p-1.5 opacity-80 hover:opacity-100 rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Add Button */}
          <div className="p-3 bg-slate-900/5">
            <button
              onClick={() => {
                onOpenAddTransaction();
                setIsOpenMobile(false);
              }}
              className={`w-full py-2.5 px-4 ${currentTheme.button} font-semibold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all hover:shadow-md cursor-pointer`}
            >
              <PlusCircle className={`w-4 h-4 ${currentTheme.buttonIcon}`} />
              <span>New Transaction</span>
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="px-3 space-y-1 mt-1">
            <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Navigation
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? `${currentTheme.activeTab} shadow-2xs`
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? currentTheme.activeIcon : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className={`w-3.5 h-3.5 ${currentTheme.activeChevron}`} />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer / User Profile */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200/60 shadow-2xs">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-medium text-xs">
                {username.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-slate-900 truncate flex items-center gap-1">
                  <span>{username}</span>
                  <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                </p>
                <p className="text-[10px] text-slate-400 truncate capitalize">
                  Theme: {theme}
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
