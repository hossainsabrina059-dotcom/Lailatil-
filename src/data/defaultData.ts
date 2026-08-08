import { Account, Category, Owner, Transaction, Transfer, Loan, MonthlyBalanceReconciliation } from '../types';

export const DEFAULT_ACCOUNTS: Account[] = [
  { id: 'acc-1', name: 'Al Arafah', type: 'bank', initialBalance: 150000, accountNumber: '1029384756' },
  { id: 'acc-2', name: 'Cash', type: 'cash', initialBalance: 45000 },
  { id: 'acc-3', name: 'Bkash', type: 'mobile_wallet', initialBalance: 32500, accountNumber: '01700000000' },
  { id: 'acc-4', name: 'Nagad', type: 'mobile_wallet', initialBalance: 18200, accountNumber: '01800000000' },
];

export const DEFAULT_CATEGORIES: Category[] = [
  // Income
  { id: 'cat-inc-1', name: 'Courier', group: 'Income', type: 'income' },
  { id: 'cat-inc-2', name: 'Pathao', group: 'Income', type: 'income' },
  { id: 'cat-inc-3', name: 'Bondhon', group: 'Income', type: 'income' },
  { id: 'cat-inc-4', name: 'Coco+sesame', group: 'Income', type: 'income' },
  { id: 'cat-inc-5', name: 'Loan repay', group: 'Income', type: 'income' },
  { id: 'cat-inc-6', name: 'Bank transfers', group: 'Income', type: 'income' },

  // Expenses - Home
  { id: 'cat-exp-1', name: 'Salaries (owner, employees, family)', group: 'Home', type: 'expense' },
  { id: 'cat-exp-2', name: 'Boosting', group: 'Home', type: 'expense' },
  { id: 'cat-exp-3', name: 'Marketing', group: 'Home', type: 'expense' },
  { id: 'cat-exp-4', name: 'Mobile expense', group: 'Home', type: 'expense' },
  { id: 'cat-exp-5', name: 'Machinery', group: 'Home', type: 'expense' },
  { id: 'cat-exp-6', name: 'Utility', group: 'Home', type: 'expense' },

  // Expenses - Raw materials
  { id: 'cat-exp-7', name: 'Supplier payments', group: 'Raw materials', type: 'expense' },
  { id: 'cat-exp-8', name: 'Bottle', group: 'Raw materials', type: 'expense' },
  { id: 'cat-exp-9', name: 'Regular & Essential Oil', group: 'Raw materials', type: 'expense' },
  { id: 'cat-exp-10', name: 'Stickers', group: 'Raw materials', type: 'expense' },
  { id: 'cat-exp-11', name: 'Bag & wrappers', group: 'Raw materials', type: 'expense' },

  // Expenses - Delivery & Logistics
  { id: 'cat-exp-12', name: 'Courier fees', group: 'Delivery & Logistics', type: 'expense' },
  { id: 'cat-exp-13', name: 'Travel/pickup cost', group: 'Delivery & Logistics', type: 'expense' },
  { id: 'cat-exp-14', name: 'Office accessories', group: 'Delivery & Logistics', type: 'expense' },

  // Expenses - Others
  { id: 'cat-exp-15', name: 'Loan', group: 'Others', type: 'expense' },
  { id: 'cat-exp-16', name: 'Savings', group: 'Others', type: 'expense' },
];

export const DEFAULT_OWNERS: Owner[] = [
  { id: 'own-1', name: 'LAILA AFROZ' },
  { id: 'own-2', name: 'JHINUK (Choto apu)' },
  { id: 'own-3', name: 'Gazi Salahuddin faruk' },
  { id: 'own-4', name: 'Lailatil Management' },
  { id: 'own-5', name: 'Family Draw' },
];

export const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-101',
    date: '2025-02-01',
    type: 'income',
    categoryId: 'cat-inc-1',
    accountId: 'acc-3',
    amount: 28500,
    note: 'Courier sales payout - Steadfast',
    createdAt: new Date('2025-02-01T10:00:00').toISOString(),
  },
  {
    id: 'tx-102',
    date: '2025-02-02',
    type: 'income',
    categoryId: 'cat-inc-2',
    accountId: 'acc-4',
    amount: 14200,
    note: 'Pathao delivery COD collection',
    createdAt: new Date('2025-02-02T11:30:00').toISOString(),
  },
  {
    id: 'tx-103',
    date: '2025-02-03',
    type: 'expense',
    categoryId: 'cat-exp-1',
    accountId: 'acc-1',
    amount: 35000,
    note: 'Monthly owner & employee salary payout',
    ownerName: 'LAILA AFROZ',
    createdAt: new Date('2025-02-03T14:00:00').toISOString(),
  },
  {
    id: 'tx-104',
    date: '2025-02-04',
    type: 'expense',
    categoryId: 'cat-exp-9',
    accountId: 'acc-1',
    amount: 22000,
    note: 'Essential oil batch bulk order from supplier',
    createdAt: new Date('2025-02-04T16:15:00').toISOString(),
  },
  {
    id: 'tx-105',
    date: '2025-02-05',
    type: 'expense',
    categoryId: 'cat-exp-2',
    accountId: 'acc-3',
    amount: 6500,
    note: 'Meta Ad Boosting for Coco+Sesame line',
    createdAt: new Date('2025-02-05T09:20:00').toISOString(),
  },
  {
    id: 'tx-106',
    date: '2025-02-06',
    type: 'income',
    categoryId: 'cat-inc-4',
    accountId: 'acc-1',
    amount: 19800,
    note: 'Bulk wholesale Coco+Sesame oil order',
    createdAt: new Date('2025-02-06T13:45:00').toISOString(),
  },
  {
    id: 'tx-107',
    date: '2025-02-07',
    type: 'expense',
    categoryId: 'cat-exp-8',
    accountId: 'acc-2',
    amount: 8400,
    note: '100ml PET bottles purchase 500 pcs',
    createdAt: new Date('2025-02-07T11:10:00').toISOString(),
  },
  {
    id: 'tx-108',
    date: '2025-02-08',
    type: 'expense',
    categoryId: 'cat-exp-12',
    accountId: 'acc-3',
    amount: 4200,
    note: 'Redx & Sundarban courier dispatch charges',
    createdAt: new Date('2025-02-08T15:30:00').toISOString(),
  },

  // FY 24-25 Historical Sample Data
  {
    id: 'tx-fy-01',
    date: '2024-07-15',
    type: 'income',
    categoryId: 'cat-inc-1',
    accountId: 'acc-1',
    amount: 145000,
    note: 'FY24-25 Q1 Sales Settlement',
    createdAt: new Date('2024-07-15T12:00:00').toISOString(),
  },
  {
    id: 'tx-fy-02',
    date: '2024-08-10',
    type: 'expense',
    categoryId: 'cat-exp-5',
    accountId: 'acc-1',
    amount: 45000,
    note: 'New cold press oil extraction machine',
    ownerName: 'JHINUK (Choto apu)',
    createdAt: new Date('2024-08-10T11:00:00').toISOString(),
  },
  {
    id: 'tx-fy-03',
    date: '2024-09-20',
    type: 'expense',
    categoryId: 'cat-exp-10',
    accountId: 'acc-2',
    amount: 12500,
    note: 'Custom stickers and label prints batch #12',
    createdAt: new Date('2024-09-20T14:30:00').toISOString(),
  },
  {
    id: 'tx-fy-04',
    date: '2024-11-05',
    type: 'expense',
    categoryId: 'cat-exp-1',
    accountId: 'acc-1',
    amount: 30000,
    note: 'Family owner salary allowance',
    ownerName: 'Family Draw',
    createdAt: new Date('2024-11-05T10:00:00').toISOString(),
  },
  {
    id: 'tx-fy-05',
    date: '2024-12-18',
    type: 'income',
    categoryId: 'cat-inc-3',
    accountId: 'acc-1',
    amount: 88000,
    note: 'Bondhon partner payout',
    createdAt: new Date('2024-12-18T16:00:00').toISOString(),
  }
];

export const DEFAULT_TRANSFERS: Transfer[] = [
  {
    id: 'tr-1',
    date: '2025-02-02',
    fromAccountId: 'acc-3', // Bkash
    toAccountId: 'acc-2', // Cash
    amount: 10000,
    note: 'Cashed out Bkash for daily office expenses',
    createdAt: new Date('2025-02-02T12:00:00').toISOString(),
  },
  {
    id: 'tr-2',
    date: '2025-02-05',
    fromAccountId: 'acc-1', // Al Arafah
    toAccountId: 'acc-4', // Nagad
    amount: 15000,
    note: 'Transferred to Nagad for courier wallet reload',
    createdAt: new Date('2025-02-05T15:00:00').toISOString(),
  }
];

export const DEFAULT_LOANS: Loan[] = [
  {
    id: 'loan-1',
    title: 'Packaging & Oil Press Machine Equipment Loan',
    type: 'given_to_lailatil',
    partyName: 'Al Arafah SME Financing',
    totalAmount: 150000,
    startDate: '2024-10-01',
    dueDate: '2025-10-01',
    status: 'partial',
    note: 'Borrowed for machine upgrade & packaging inventory',
    payments: [
      {
        id: 'lp-1',
        date: '2024-11-01',
        amount: 25000,
        accountId: 'acc-1',
        note: '1st Installment repayment',
        createdAt: new Date('2024-11-01T10:00:00').toISOString(),
      },
      {
        id: 'lp-2',
        date: '2024-12-01',
        amount: 25000,
        accountId: 'acc-1',
        note: '2nd Installment repayment',
        createdAt: new Date('2024-12-01T10:00:00').toISOString(),
      },
    ],
    createdAt: new Date('2024-10-01T09:00:00').toISOString(),
  },
  {
    id: 'loan-2',
    title: 'Emergency Short-term Loan to Partner Merchant',
    type: 'given_by_lailatil',
    partyName: 'Rahman Agro Trade',
    totalAmount: 40000,
    startDate: '2025-01-15',
    dueDate: '2025-03-15',
    status: 'partial',
    note: 'Lent for raw sesame seed batch deposit',
    payments: [
      {
        id: 'lp-3',
        date: '2025-02-01',
        amount: 15000,
        accountId: 'acc-1',
        note: 'Partial repayment received in bank',
        createdAt: new Date('2025-02-01T14:00:00').toISOString(),
      },
    ],
    createdAt: new Date('2025-01-15T11:00:00').toISOString(),
  },
];

export const DEFAULT_MONTHLY_RECONCILIATIONS: MonthlyBalanceReconciliation[] = [
  {
    monthKey: '2025-02',
    actualHasAmount: 485000,
    calculatedShouldHaveAmount: 485000,
    varianceNote: 'Physical bank & cash matches system ledger exactly',
    updatedAt: new Date('2025-02-01T08:00:00').toISOString(),
  },
];

