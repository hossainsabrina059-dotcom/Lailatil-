import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { Header } from './components/Header';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { TransfersPage } from './pages/TransfersPage';
import { SettingsPage } from './pages/SettingsPage';
import { ReportsPage } from './pages/ReportsPage';
import { BatchImportPage } from './pages/BatchImportPage';
import { IncomeVsExpensePage } from './pages/IncomeVsExpensePage';
import { LoansPage } from './pages/LoansPage';
import { AddTransactionModal } from './pages/AddTransactionModal';
import { Transaction } from './types';

const MainApp: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Modal State
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const handleOpenAddTransaction = () => {
    setEditingTransaction(null);
    setIsAddTxOpen(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsAddTxOpen(true);
  };

  const handleOpenAddTransfer = () => {
    setActiveTab('transfers');
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard Overview';
      case 'transactions':
        return 'Transaction History';
      case 'income_vs_expense':
        return 'Income vs Expenditure Analysis';
      case 'loans':
        return 'Loans & Borrowings';
      case 'transfers':
        return 'Account Transfers';
      case 'reports':
        return 'Reports & Excel Export';
      case 'import':
        return 'Historical Data Batch Import';
      case 'settings':
        return 'Settings & Categories';
      default:
        return 'Lailatil Account Handler';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased flex">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddTransaction={handleOpenAddTransaction}
        isOpenMobile={isMobileSidebarOpen}
        setIsOpenMobile={setIsMobileSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Header
          title={getPageTitle()}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenAddTransaction={handleOpenAddTransaction}
          onOpenAddTransfer={handleOpenAddTransfer}
        />

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardPage
              onNavigate={setActiveTab}
              onOpenAddTransaction={handleOpenAddTransaction}
              onOpenAddTransfer={handleOpenAddTransfer}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsPage
              onOpenAddTransaction={handleOpenAddTransaction}
              onEditTransaction={handleEditTransaction}
            />
          )}

          {activeTab === 'income_vs_expense' && <IncomeVsExpensePage />}

          {activeTab === 'loans' && <LoansPage />}

          {activeTab === 'transfers' && <TransfersPage />}

          {activeTab === 'reports' && <ReportsPage />}

          {activeTab === 'import' && <BatchImportPage />}

          {activeTab === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Add / Edit Transaction Modal */}
      <AddTransactionModal
        isOpen={isAddTxOpen}
        onClose={() => {
          setIsAddTxOpen(false);
          setEditingTransaction(null);
        }}
        editingTransaction={editingTransaction}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <MainApp />
      </DataProvider>
    </AuthProvider>
  );
}
