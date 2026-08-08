export type AccountType = 'bank' | 'cash' | 'mobile_wallet';

export type TransactionType = 'income' | 'expense';

export type CategoryGroup = 'Home' | 'Raw materials' | 'Delivery & Logistics' | 'Others' | string;

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: number;
  accountNumber?: string;
}

export interface Category {
  id: string;
  name: string;
  group: CategoryGroup;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  categoryId: string;
  accountId: string;
  amount: number;
  note?: string;
  ownerName?: string; // Optional tag for owner expenses/draws
  memoUrl?: string; // Base64 data URL for compressed bill/memo photo
  memoFileName?: string;
  createdAt: string;
}

export type LoanType = 'given_to_lailatil' | 'given_by_lailatil';

export interface LoanPayment {
  id: string;
  date: string;
  amount: number;
  accountId: string;
  note?: string;
  createdAt: string;
}

export interface Loan {
  id: string;
  title: string;
  type: LoanType; // 'given_to_lailatil' (Liability) or 'given_by_lailatil' (Receivable/Asset)
  partyName: string; // Lender or Borrower name
  totalAmount: number;
  startDate: string; // YYYY-MM-DD
  dueDate?: string;
  status: 'active' | 'repaid' | 'partial';
  note?: string;
  payments: LoanPayment[];
  createdAt: string;
}

export interface MonthlyBalanceReconciliation {
  monthKey: string; // YYYY-MM e.g. "2025-02"
  actualHasAmount: number; // Physical cash/bank amount Lailatil physically HAS in hand
  calculatedShouldHaveAmount: number; // System ledger calculated opening balance
  varianceNote?: string;
  updatedAt: string;
}

export interface Transfer {
  id: string;
  date: string; // YYYY-MM-DD
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  note?: string;
  createdAt: string;
}

export interface Owner {
  id: string;
  name: string;
}

export interface DateFilter {
  type: 'all' | 'today' | 'this_week' | 'this_month' | 'fy24_25' | 'this_year' | 'custom';
  startDate?: string;
  endDate?: string;
  year?: number;
  month?: number; // 0-11
}

export interface DashboardMetrics {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  accountBalances: Record<string, number>;
  categorySpending: Array<{
    categoryId: string;
    categoryName: string;
    group: string;
    amount: number;
    percentage: number;
  }>;
  ownerExpenses: Array<{
    ownerName: string;
    totalAmount: number;
    percentage: number;
  }>;
}
