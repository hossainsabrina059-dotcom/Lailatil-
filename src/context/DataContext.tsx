import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Account,
  Category,
  Transaction,
  Transfer,
  Owner,
  DateFilter,
  DashboardMetrics,
  Loan,
  LoanPayment,
  MonthlyBalanceReconciliation,
} from '../types';
import {
  DEFAULT_ACCOUNTS,
  DEFAULT_CATEGORIES,
  DEFAULT_OWNERS,
  DEFAULT_TRANSACTIONS,
  DEFAULT_TRANSFERS,
  DEFAULT_LOANS,
  DEFAULT_MONTHLY_RECONCILIATIONS,
} from '../data/defaultData';

export type AppTheme = 'emerald' | 'rose' | 'amber' | 'slate';

interface DataContextType {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  transfers: Transfer[];
  owners: Owner[];
  loans: Loan[];
  monthlyReconciliations: MonthlyBalanceReconciliation[];
  dateFilter: DateFilter;
  setDateFilter: React.Dispatch<React.SetStateAction<DateFilter>>;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;

  // Account Operations
  addAccount: (acc: Omit<Account, 'id'>) => Account;
  updateAccount: (id: string, acc: Partial<Account>) => void;
  deleteAccount: (id: string) => boolean;

  // Category Operations
  addCategory: (cat: Omit<Category, 'id'>) => Category;
  updateCategory: (id: string, cat: Partial<Category>) => void;
  deleteCategory: (id: string) => boolean;

  // Owner Operations
  addOwner: (name: string) => Owner;
  deleteOwner: (id: string) => void;

  // Transaction Operations
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Transaction;
  addBulkTransactions: (txs: Array<Omit<Transaction, 'id' | 'createdAt'>>) => void;
  updateTransaction: (id: string, tx: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Transfer Operations
  addTransfer: (tr: Omit<Transfer, 'id' | 'createdAt'>) => Transfer;
  deleteTransfer: (id: string) => void;

  // Loan Operations
  addLoan: (loan: Omit<Loan, 'id' | 'createdAt' | 'payments' | 'status'>) => Loan;
  updateLoan: (id: string, loan: Partial<Loan>) => void;
  deleteLoan: (id: string) => void;
  addLoanPayment: (loanId: string, payment: Omit<LoanPayment, 'id' | 'createdAt'>) => void;
  deleteLoanPayment: (loanId: string, paymentId: string) => void;

  // Reconciliation Operations
  setMonthlyReconciliation: (rec: MonthlyBalanceReconciliation) => void;
  getMonthlyReconciliation: (monthKey: string) => MonthlyBalanceReconciliation | undefined;

  // Computed Properties & Filtering
  calculatedAccountBalances: Record<string, number>;
  getFilteredTransactions: (options?: {
    dateFilterOverride?: DateFilter;
    categoryId?: string;
    accountId?: string;
    type?: 'income' | 'expense' | 'all';
    ownerName?: string;
    searchQuery?: string;
  }) => Transaction[];
  getFilteredTransfers: (options?: {
    dateFilterOverride?: DateFilter;
    accountId?: string;
    searchQuery?: string;
  }) => Transfer[];
  dashboardMetrics: DashboardMetrics;

  // Tools
  resetToDefaults: () => void;
  clearAllData: () => void;
  formatCurrency: (amount: number) => string;
}

const DataContext = createContext<DataContextType | null>(null);

const STORAGE_KEYS = {
  ACCOUNTS: 'lailatil_accounts_v1',
  CATEGORIES: 'lailatil_categories_v1',
  TRANSACTIONS: 'lailatil_transactions_v1',
  TRANSFERS: 'lailatil_transfers_v1',
  OWNERS: 'lailatil_owners_v1',
  LOANS: 'lailatil_loans_v1',
  RECONCILIATIONS: 'lailatil_reconciliations_v1',
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('lailatil_theme_v1');
    return (saved as AppTheme) || 'emerald';
  });

  const setTheme = (newTheme: AppTheme) => {
    setThemeState(newTheme);
    localStorage.setItem('lailatil_theme_v1', newTheme);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    return saved ? JSON.parse(saved) : DEFAULT_ACCOUNTS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [owners, setOwners] = useState<Owner[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.OWNERS);
    let parsed: Owner[] = saved ? JSON.parse(saved) : DEFAULT_OWNERS;
    // Strictly filter out any owner named "Sabrina"
    parsed = parsed.filter((o) => !o.name.toLowerCase().includes('sabrina'));
    // Ensure essential owners exist: 'LAILA AFROZ', 'JHINUK (Choto apu)', 'Gazi Salahuddin faruk'
    const requiredOwners = ['LAILA AFROZ', 'JHINUK (Choto apu)', 'Gazi Salahuddin faruk'];
    requiredOwners.forEach((reqName) => {
      const exists = parsed.some(
        (o) => o.name.toLowerCase().trim() === reqName.toLowerCase().trim()
      );
      if (!exists) {
        parsed.unshift({
          id: 'own-' + Date.now() + Math.random().toString(36).substr(2, 3),
          name: reqName,
        });
      }
    });
    return parsed;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });

  const [transfers, setTransfers] = useState<Transfer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRANSFERS);
    return saved ? JSON.parse(saved) : DEFAULT_TRANSFERS;
  });

  const [loans, setLoans] = useState<Loan[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOANS);
    return saved ? JSON.parse(saved) : DEFAULT_LOANS;
  });

  const [monthlyReconciliations, setMonthlyReconciliations] = useState<MonthlyBalanceReconciliation[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RECONCILIATIONS);
    return saved ? JSON.parse(saved) : DEFAULT_MONTHLY_RECONCILIATIONS;
  });

  const [dateFilter, setDateFilter] = useState<DateFilter>({
    type: 'this_month',
  });

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OWNERS, JSON.stringify(owners));
  }, [owners]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSFERS, JSON.stringify(transfers));
  }, [transfers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));
  }, [loans]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECONCILIATIONS, JSON.stringify(monthlyReconciliations));
  }, [monthlyReconciliations]);

  // Account Balance Calculation
  const calculatedAccountBalances = useMemo(() => {
    const balances: Record<string, number> = {};

    accounts.forEach((acc) => {
      balances[acc.id] = Number(acc.initialBalance || 0);
    });

    transactions.forEach((tx) => {
      if (balances[tx.accountId] !== undefined) {
        if (tx.type === 'income') {
          balances[tx.accountId] += Number(tx.amount || 0);
        } else if (tx.type === 'expense') {
          balances[tx.accountId] -= Number(tx.amount || 0);
        }
      }
    });

    transfers.forEach((tr) => {
      if (balances[tr.fromAccountId] !== undefined) {
        balances[tr.fromAccountId] -= Number(tr.amount || 0);
      }
      if (balances[tr.toAccountId] !== undefined) {
        balances[tr.toAccountId] += Number(tr.amount || 0);
      }
    });

    // Loan repayments impact account balances
    loans.forEach((loan) => {
      loan.payments.forEach((payment) => {
        if (balances[payment.accountId] !== undefined) {
          if (loan.type === 'given_to_lailatil') {
            // Repaying a loan given to Lailatil reduces cash/bank
            balances[payment.accountId] -= Number(payment.amount || 0);
          } else if (loan.type === 'given_by_lailatil') {
            // Receiving repayment for a loan given by Lailatil increases cash/bank
            balances[payment.accountId] += Number(payment.amount || 0);
          }
        }
      });
    });

    return balances;
  }, [accounts, transactions, transfers, loans]);

  // Account CRUD
  const addAccount = (acc: Omit<Account, 'id'>) => {
    const newAccount: Account = {
      ...acc,
      id: 'acc-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    };
    setAccounts((prev) => [...prev, newAccount]);
    return newAccount;
  };

  const updateAccount = (id: string, updated: Partial<Account>) => {
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === id ? { ...acc, ...updated } : acc))
    );
  };

  const deleteAccount = (id: string) => {
    // Prevent deletion if account is in use
    const hasTx = transactions.some((tx) => tx.accountId === id);
    const hasTr = transfers.some((tr) => tr.fromAccountId === id || tr.toAccountId === id);
    if (hasTx || hasTr) {
      return false;
    }
    setAccounts((prev) => prev.filter((acc) => acc.id !== id));
    return true;
  };

  // Category CRUD
  const addCategory = (cat: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...cat,
      id: 'cat-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    };
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  };

  const updateCategory = (id: string, updated: Partial<Category>) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, ...updated } : cat))
    );
  };

  const deleteCategory = (id: string) => {
    const hasTx = transactions.some((tx) => tx.categoryId === id);
    if (hasTx) return false;
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
    return true;
  };

  // Owner CRUD
  const addOwner = (name: string) => {
    const newOwner: Owner = {
      id: 'own-' + Date.now(),
      name: name.trim(),
    };
    setOwners((prev) => [...prev, newOwner]);
    return newOwner;
  };

  const deleteOwner = (id: string) => {
    setOwners((prev) => prev.filter((o) => o.id !== id));
  };

  // Transaction CRUD
  const addTransaction = (tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTx: Transaction = {
      ...tx,
      id: 'tx-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    return newTx;
  };

  const addBulkTransactions = (txs: Array<Omit<Transaction, 'id' | 'createdAt'>>) => {
    const now = new Date().toISOString();
    const newTxs: Transaction[] = txs.map((tx, idx) => ({
      ...tx,
      id: 'tx-bulk-' + Date.now() + '-' + idx + '-' + Math.random().toString(36).substr(2, 4),
      createdAt: now,
    }));
    setTransactions((prev) => [...newTxs, ...prev]);
  };

  const updateTransaction = (id: string, updated: Partial<Transaction>) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, ...updated } : tx))
    );
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  // Transfer CRUD
  const addTransfer = (tr: Omit<Transfer, 'id' | 'createdAt'>) => {
    const newTr: Transfer = {
      ...tr,
      id: 'tr-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      createdAt: new Date().toISOString(),
    };
    setTransfers((prev) => [newTr, ...prev]);
    return newTr;
  };

  const deleteTransfer = (id: string) => {
    setTransfers((prev) => prev.filter((tr) => tr.id !== id));
  };

  // Helper Date Matcher
  const matchDate = useCallback((txDateStr: string, filter: DateFilter): boolean => {
    if (filter.type === 'all') return true;

    const txDate = new Date(txDateStr + 'T00:00:00');
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    if (filter.type === 'today') {
      return txDateStr === todayStr;
    }

    if (filter.type === 'this_week') {
      const startOfWeek = new Date(today);
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Monday start
      startOfWeek.setDate(diff);
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      return txDate >= startOfWeek && txDate <= endOfWeek;
    }

    if (filter.type === 'this_month') {
      return (
        txDate.getFullYear() === today.getFullYear() &&
        txDate.getMonth() === today.getMonth()
      );
    }

    if (filter.type === 'this_year') {
      return txDate.getFullYear() === today.getFullYear();
    }

    if (filter.type === 'fy24_25') {
      // Fiscal Year 2024-2025: July 1, 2024 to June 30, 2025
      const fyStart = new Date('2024-07-01T00:00:00');
      const fyEnd = new Date('2025-06-30T23:59:59');
      return txDate >= fyStart && txDate <= fyEnd;
    }

    if (filter.type === 'custom') {
      let valid = true;
      if (filter.startDate) {
        const start = new Date(filter.startDate + 'T00:00:00');
        if (txDate < start) valid = false;
      }
      if (filter.endDate) {
        const end = new Date(filter.endDate + 'T23:59:59');
        if (txDate > end) valid = false;
      }
      if (filter.year !== undefined && filter.year !== null) {
        if (txDate.getFullYear() !== filter.year) valid = false;
      }
      if (filter.month !== undefined && filter.month !== null && filter.month >= 0) {
        if (txDate.getMonth() !== filter.month) valid = false;
      }
      return valid;
    }

    return true;
  }, []);

  // Filtered Transactions
  const getFilteredTransactions = useCallback(
    (options?: {
      dateFilterOverride?: DateFilter;
      categoryId?: string;
      accountId?: string;
      type?: 'income' | 'expense' | 'all';
      ownerName?: string;
      searchQuery?: string;
    }) => {
      const activeFilter = options?.dateFilterOverride || dateFilter;

      return transactions.filter((tx) => {
        // Date filter
        if (!matchDate(tx.date, activeFilter)) return false;

        // Category filter
        if (options?.categoryId && tx.categoryId !== options.categoryId) return false;

        // Account filter
        if (options?.accountId && tx.accountId !== options.accountId) return false;

        // Type filter
        if (options?.type && options.type !== 'all' && tx.type !== options.type)
          return false;

        // Owner filter
        if (options?.ownerName && options.ownerName !== 'all') {
          if (options.ownerName === 'unassigned') {
            if (tx.ownerName) return false;
          } else if (tx.ownerName !== options.ownerName) {
            return false;
          }
        }

        // Search Query (matches note, category name, account name, amount)
        if (options?.searchQuery) {
          const q = options.searchQuery.toLowerCase().trim();
          const noteMatch = tx.note?.toLowerCase().includes(q);
          const amountMatch = tx.amount.toString().includes(q);
          const ownerMatch = tx.ownerName?.toLowerCase().includes(q);

          const cat = categories.find((c) => c.id === tx.categoryId);
          const catMatch = cat?.name.toLowerCase().includes(q) || cat?.group.toLowerCase().includes(q);

          const acc = accounts.find((a) => a.id === tx.accountId);
          const accMatch = acc?.name.toLowerCase().includes(q);

          if (!noteMatch && !amountMatch && !ownerMatch && !catMatch && !accMatch) {
            return false;
          }
        }

        return true;
      });
    },
    [transactions, dateFilter, matchDate, categories, accounts]
  );

  // Filtered Transfers
  const getFilteredTransfers = useCallback(
    (options?: {
      dateFilterOverride?: DateFilter;
      accountId?: string;
      searchQuery?: string;
    }) => {
      const activeFilter = options?.dateFilterOverride || dateFilter;

      return transfers.filter((tr) => {
        if (!matchDate(tr.date, activeFilter)) return false;

        if (options?.accountId) {
          if (tr.fromAccountId !== options.accountId && tr.toAccountId !== options.accountId) {
            return false;
          }
        }

        if (options?.searchQuery) {
          const q = options.searchQuery.toLowerCase().trim();
          const noteMatch = tr.note?.toLowerCase().includes(q);
          const amountMatch = tr.amount.toString().includes(q);

          const fromAcc = accounts.find((a) => a.id === tr.fromAccountId)?.name.toLowerCase();
          const toAcc = accounts.find((a) => a.id === tr.toAccountId)?.name.toLowerCase();
          const accMatch = fromAcc?.includes(q) || toAcc?.includes(q);

          if (!noteMatch && !amountMatch && !accMatch) return false;
        }

        return true;
      });
    },
    [transfers, dateFilter, matchDate, accounts]
  );

  // Computed Dashboard Metrics
  const dashboardMetrics = useMemo<DashboardMetrics>(() => {
    const currentFilteredTxs = getFilteredTransactions();

    let totalIncome = 0;
    let totalExpenses = 0;
    const catMap: Record<string, number> = {};
    const ownerMap: Record<string, number> = {};

    currentFilteredTxs.forEach((tx) => {
      if (tx.type === 'income') {
        totalIncome += Number(tx.amount || 0);
      } else if (tx.type === 'expense') {
        totalExpenses += Number(tx.amount || 0);

        // Spending per category
        catMap[tx.categoryId] = (catMap[tx.categoryId] || 0) + Number(tx.amount || 0);

        // Owner expense tracking
        if (tx.ownerName) {
          ownerMap[tx.ownerName] = (ownerMap[tx.ownerName] || 0) + Number(tx.amount || 0);
        }
      }
    });

    const netBalance = totalIncome - totalExpenses;

    // Category spending list sorted highest to lowest
    const categorySpending = categories
      .filter((c) => c.type === 'expense')
      .map((cat) => {
        const amount = catMap[cat.id] || 0;
        const percentage = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
        return {
          categoryId: cat.id,
          categoryName: cat.name,
          group: cat.group,
          amount,
          percentage,
        };
      })
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    // Owner expenses list
    const totalOwnerExpenses = Object.values(ownerMap).reduce((a, b) => a + b, 0);
    const ownerExpenses = Object.entries(ownerMap)
      .map(([ownerName, totalAmount]) => ({
        ownerName,
        totalAmount,
        percentage: totalOwnerExpenses > 0 ? (totalAmount / totalOwnerExpenses) * 100 : 0,
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount);

    return {
      totalIncome,
      totalExpenses,
      netBalance,
      accountBalances: calculatedAccountBalances,
      categorySpending,
      ownerExpenses,
    };
  }, [getFilteredTransactions, categories, calculatedAccountBalances]);

  // Loan Operations
  const addLoan = (loanData: Omit<Loan, 'id' | 'createdAt' | 'payments' | 'status'>): Loan => {
    const newLoan: Loan = {
      ...loanData,
      id: 'loan-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      status: 'active',
      payments: [],
      createdAt: new Date().toISOString(),
    };
    setLoans((prev) => [newLoan, ...prev]);
    return newLoan;
  };

  const updateLoan = (id: string, updated: Partial<Loan>) => {
    setLoans((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...updated } : l))
    );
  };

  const deleteLoan = (id: string) => {
    setLoans((prev) => prev.filter((l) => l.id !== id));
  };

  const addLoanPayment = (loanId: string, paymentData: Omit<LoanPayment, 'id' | 'createdAt'>) => {
    const newPayment: LoanPayment = {
      ...paymentData,
      id: 'lp-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      createdAt: new Date().toISOString(),
    };

    setLoans((prev) =>
      prev.map((l) => {
        if (l.id !== loanId) return l;

        const updatedPayments = [...l.payments, newPayment];
        const paidTotal = updatedPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
        let status: 'active' | 'repaid' | 'partial' = 'active';

        if (paidTotal >= l.totalAmount) {
          status = 'repaid';
        } else if (paidTotal > 0) {
          status = 'partial';
        }

        return {
          ...l,
          payments: updatedPayments,
          status,
        };
      })
    );
  };

  const deleteLoanPayment = (loanId: string, paymentId: string) => {
    setLoans((prev) =>
      prev.map((l) => {
        if (l.id !== loanId) return l;

        const updatedPayments = l.payments.filter((p) => p.id !== paymentId);
        const paidTotal = updatedPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
        let status: 'active' | 'repaid' | 'partial' = 'active';

        if (paidTotal >= l.totalAmount) {
          status = 'repaid';
        } else if (paidTotal > 0) {
          status = 'partial';
        }

        return {
          ...l,
          payments: updatedPayments,
          status,
        };
      })
    );
  };

  // Monthly Reconciliation Operations
  const setMonthlyReconciliation = (rec: MonthlyBalanceReconciliation) => {
    setMonthlyReconciliations((prev) => {
      const exists = prev.some((r) => r.monthKey === rec.monthKey);
      if (exists) {
        return prev.map((r) => (r.monthKey === rec.monthKey ? rec : r));
      }
      return [...prev, rec];
    });
  };

  const getMonthlyReconciliation = useCallback(
    (monthKey: string) => {
      return monthlyReconciliations.find((r) => r.monthKey === monthKey);
    },
    [monthlyReconciliations]
  );

  // Helpers
  const resetToDefaults = () => {
    setAccounts(DEFAULT_ACCOUNTS);
    setCategories(DEFAULT_CATEGORIES);
    setOwners(DEFAULT_OWNERS);
    setTransactions(DEFAULT_TRANSACTIONS);
    setTransfers(DEFAULT_TRANSFERS);
    setLoans(DEFAULT_LOANS);
    setMonthlyReconciliations(DEFAULT_MONTHLY_RECONCILIATIONS);
    setDateFilter({ type: 'this_month' });
  };

  const clearAllData = () => {
    setTransactions([]);
    setTransfers([]);
    setLoans([]);
  };

  const formatCurrency = (amount: number): string => {
    const formatted = new Intl.NumberFormat('en-BD', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
    return `৳ ${formatted}`;
  };

  return (
    <DataContext.Provider
      value={{
        accounts,
        categories,
        transactions,
        transfers,
        owners,
        loans,
        monthlyReconciliations,
        dateFilter,
        setDateFilter,
        theme,
        setTheme,
        addAccount,
        updateAccount,
        deleteAccount,
        addCategory,
        updateCategory,
        deleteCategory,
        addOwner,
        deleteOwner,
        addTransaction,
        addBulkTransactions,
        updateTransaction,
        deleteTransaction,
        addTransfer,
        deleteTransfer,
        addLoan,
        updateLoan,
        deleteLoan,
        addLoanPayment,
        deleteLoanPayment,
        setMonthlyReconciliation,
        getMonthlyReconciliation,
        calculatedAccountBalances,
        getFilteredTransactions,
        getFilteredTransfers,
        dashboardMetrics,
        resetToDefaults,
        clearAllData,
        formatCurrency,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
