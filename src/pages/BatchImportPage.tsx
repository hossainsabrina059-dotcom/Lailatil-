import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Download,
  Plus,
  ArrowRight,
  Database,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface ParsedRow {
  date: string;
  type: 'income' | 'expense';
  categoryName: string;
  accountName: string;
  amount: number;
  note?: string;
  ownerName?: string;
  matchedCategoryId: string;
  matchedAccountId: string;
  isValid: boolean;
  validationError?: string;
}

export const BatchImportPage: React.FC = () => {
  const { categories, accounts, owners, addBulkTransactions, formatCurrency } = useData();

  const [rawCsvText, setRawCsvText] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [isParsed, setIsParsed] = useState<boolean>(false);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');

  // Sample CSV / Excel Template Download
  const downloadSampleTemplate = () => {
    const data = [
      {
        'Date': '2024-07-05',
        'Type': 'income',
        'Category': 'Courier',
        'Account': 'Al Arafah',
        'Amount': 85000,
        'Note': 'FY24-25 Q1 Courier Settlement',
        'Owner': '',
      },
      {
        'Date': '2024-07-10',
        'Type': 'expense',
        'Category': 'Salaries (owner, employees, family)',
        'Account': 'Al Arafah',
        'Amount': 35000,
        'Note': 'Staff salary July 2024',
        'Owner': 'LAILA AFROZ',
      },
      {
        'Date': '2024-08-12',
        'Type': 'expense',
        'Category': 'Supplier payments',
        'Account': 'Al Arafah',
        'Amount': 42000,
        'Note': 'Raw materials oil batch payment',
        'Owner': '',
      },
      {
        'Date': '2024-09-01',
        'Type': 'expense',
        'Category': 'Boosting',
        'Account': 'Bkash',
        'Amount': 6500,
        'Note': 'Meta Ad boosting campaign',
        'Owner': '',
      },
      {
        'Date': '2024-10-15',
        'Type': 'income',
        'Category': 'Pathao',
        'Account': 'Nagad',
        'Amount': 18500,
        'Note': 'Pathao COD payout',
        'Owner': '',
      },
      {
        'Date': '2024-11-20',
        'Type': 'expense',
        'Category': 'Bottle',
        'Account': 'Cash',
        'Amount': 12000,
        'Note': '100ml PET bottle packaging',
        'Owner': 'JHINUK (Choto apu)',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Import Template');

    XLSX.writeFile(workbook, 'Lailatil_FY24_25_Import_Template.xlsx');
  };

  // Pre-load FY24–25 Historical Budget Sample Data
  const loadFY2425SampleBatch = () => {
    const sampleCsv =
      'Date,Type,Category,Account,Amount,Note,Owner\n' +
      '2024-07-01,income,Courier,Al Arafah,120000,FY24-25 July Sales Courier Settlement,\n' +
      '2024-07-05,expense,Salaries (owner, employees, family),Al Arafah,32000,July Owner & Employee Salary,LAILA AFROZ\n' +
      '2024-07-15,expense,Regular & Essential Oil,Al Arafah,28000,Raw materials oil stock,\n' +
      '2024-08-02,expense,Boosting,Bkash,8500,August Meta Ad Boosting,\n' +
      '2024-08-10,income,Pathao,Nagad,24500,Pathao COD collection,\n' +
      '2024-09-01,expense,Bottle,Cash,14000,Bottle & Jar packaging bulk order,\n' +
      '2024-09-18,expense,Stickers,Cash,6500,Label printing batch #14,\n' +
      '2024-10-05,expense,Courier fees,Bkash,9200,Courier dispatch fees,Gazi Salahuddin faruk\n' +
      '2024-11-12,income,Coco+sesame,Al Arafah,45000,Coco+Sesame wholesale bulk order,\n' +
      '2024-12-01,expense,Salaries (owner, employees, family),Al Arafah,30000,December family draw allowance,Family Draw';

    setRawCsvText(sampleCsv);
    setFileName('Sample_FY24_25_Batch.csv');
    parseCsvText(sampleCsv);
  };

  // Process rows from workbook or JS array
  const processRawArrayRows = (rawObjects: Record<string, any>[]) => {
    const rows: ParsedRow[] = [];

    rawObjects.forEach((item) => {
      // Key lookups flexible for both Bangla & English header variants
      const dateVal =
        item['Date'] || item['date'] || item['তারিখ'] || new Date().toISOString().split('T')[0];
      const rawType = String(
        item['Type'] || item['type'] || item['প্রকার'] || 'expense'
      ).toLowerCase();
      const type: 'income' | 'expense' = rawType.includes('inc') || rawType.includes('আয়')
        ? 'income'
        : 'expense';
      const categoryName = String(
        item['Category'] || item['category'] || item['ক্যাটাগরি'] || ''
      ).trim();
      const accountName = String(
        item['Account'] || item['account'] || item['একাউন্ট'] || ''
      ).trim();

      const rawAmount = item['Amount'] || item['amount'] || item['পরিমাণ'] || 0;
      const amount = typeof rawAmount === 'number' ? rawAmount : parseFloat(String(rawAmount).replace(/[^0-9.]/g, '')) || 0;

      // Note/Memo field is directly saved to transaction note
      const note = String(
        item['Note'] || item['note'] || item['Memo'] || item['memo'] || item['বিবরণ'] || item['বিবরণের কথা'] || ''
      ).trim();

      const ownerName = String(
        item['Owner'] || item['owner'] || item['মালিক'] || ''
      ).trim();

      // Category matching
      let matchedCat = categories.find(
        (c) => c.name.toLowerCase() === categoryName.toLowerCase()
      );
      if (!matchedCat && categoryName) {
        matchedCat = categories.find(
          (c) => c.name.toLowerCase().includes(categoryName.toLowerCase())
        );
      }
      if (!matchedCat) {
        matchedCat = categories.find((c) => c.type === type) || categories[0];
      }

      // Account matching
      let matchedAcc = accounts.find(
        (a) => a.name.toLowerCase() === accountName.toLowerCase()
      );
      if (!matchedAcc && accountName) {
        matchedAcc = accounts.find(
          (a) => a.name.toLowerCase().includes(accountName.toLowerCase())
        );
      }
      if (!matchedAcc) {
        matchedAcc = accounts[0];
      }

      const isValid = !isNaN(amount) && amount > 0;

      rows.push({
        date: String(dateVal).substring(0, 10),
        type,
        categoryName: categoryName || matchedCat.name,
        accountName: accountName || matchedAcc.name,
        amount,
        note,
        ownerName,
        matchedCategoryId: matchedCat.id,
        matchedAccountId: matchedAcc.id,
        isValid,
        validationError: !isValid ? 'Invalid amount' : undefined,
      });
    });

    setParsedRows(rows);
    setIsParsed(true);
  };

  // Handle File Upload (.xlsx, .xls, .csv, .txt)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const buffer = evt.target?.result as ArrayBuffer;
        const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonRows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, {
          defval: '',
        });

        if (jsonRows.length === 0) {
          alert('Selected Excel/CSV file appears to be empty or has no data rows.');
          return;
        }

        processRawArrayRows(jsonRows);
      } catch (err) {
        console.error('Failed to parse sheet:', err);
        alert('Could not read Excel/CSV file. Please ensure it is a valid .xlsx, .xls, or .csv document.');
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // Direct CSV Text Parser
  const parseCsvText = (text: string) => {
    const lines = text
      .split(/\r\n|\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length < 2) {
      alert('CSV text must have a header row and at least 1 data row.');
      return;
    }

    const jsonObjects: Record<string, any>[] = [];
    const headers = lines[0].split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''));

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''));
      if (cols.length < 3) continue;

      const obj: Record<string, any> = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] || '';
      });
      jsonObjects.push(obj);
    }

    processRawArrayRows(jsonObjects);
  };

  // Execute Bulk Import
  const handleExecuteImport = () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      alert('No valid rows found to import.');
      return;
    }

    const txsToImport = validRows.map((r) => ({
      date: r.date,
      type: r.type,
      categoryId: r.matchedCategoryId,
      accountId: r.matchedAccountId,
      amount: r.amount,
      note: r.note || 'FY24-25 Batch Import',
      ownerName: r.ownerName || undefined,
    }));

    addBulkTransactions(txsToImport);

    setImportSuccessMsg(`Successfully imported ${validRows.length} historical transactions into ledger!`);
    setIsParsed(false);
    setParsedRows([]);
    setRawCsvText('');
    setTimeout(() => setImportSuccessMsg(''), 5000);
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <UploadCloud className="w-5 h-5 text-emerald-600" />
          <span>Historical FY24–25 Batch Data Import</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Bulk-import historical budget or transaction rows from CSV or Excel sheets into your active Lailatil ledger.
        </p>
      </div>

      {importSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold rounded-2xl flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{importSuccessMsg}</span>
        </div>
      )}

      {/* STEP 1: IMPORT CONTROLS & LOADERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* File Upload Box */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Upload Excel (.xlsx, .xls) or CSV File</span>
          </h3>

          <div className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-2xl p-6 text-center bg-slate-50/50 transition-colors">
            <FileSpreadsheet className="w-8 h-8 text-emerald-600/70 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-800">
              Select or drag your Excel (.xlsx, .xls) or CSV file
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Supports columns: Date, Type, Category, Account, Amount, Note/Memo, Owner
            </p>

            <input
              type="file"
              accept=".xlsx,.xls,.csv,.txt"
              onChange={handleFileUpload}
              className="mt-3 block w-full text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
            />
            {fileName && (
              <p className="text-xs font-bold text-emerald-700 mt-2">
                Loaded file: {fileName}
              </p>
            )}
          </div>
        </div>

        {/* FY24-25 Presets & Template Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-600" />
              <span>FY24–25 Historical Budget Presets</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Easily load pre-built sample FY24–25 budget transactions or download a formatted Excel (.xlsx) template for mapping.
            </p>
          </div>

          <div className="space-y-2">
            <button
              onClick={loadFY2425SampleBatch}
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-semibold text-xs rounded-xl transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Load FY24–25 Historical Sample Batch</span>
              <ArrowRight className="w-4 h-4 text-slate-500" />
            </button>

            <button
              onClick={downloadSampleTemplate}
              className="w-full py-2.5 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Download Excel (.xlsx) Import Template</span>
              <Download className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* STEP 2: RAW TEXT / DIRECT PASTE AREA */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900">
          Or Paste CSV / Tabular Text Data Directly
        </h3>
        <textarea
          rows={4}
          value={rawCsvText}
          onChange={(e) => setRawCsvText(e.target.value)}
          placeholder="Date,Type,Category,Account,Amount,Note,Owner&#10;2024-07-05,income,Courier,Al Arafah,85000,FY24-25 Q1 Courier Settlement,"
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:bg-white focus:outline-none"
        />

        <button
          onClick={() => parseCsvText(rawCsvText)}
          disabled={!rawCsvText.trim()}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          Parse & Preview Batch Rows
        </button>
      </div>

      {/* STEP 3: INTERACTIVE PREVIEW & CATEGORY/ACCOUNT MAPPING */}
      {isParsed && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Preview & Category / Account Mapping
              </h3>
              <p className="text-xs text-slate-500">
                Review parsed items below. Adjust mapped categories or accounts if needed before importing.
              </p>
            </div>

            <button
              onClick={handleExecuteImport}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Import {parsedRows.filter((r) => r.isValid).length} Rows to Ledger</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-3">Date</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Mapped Category</th>
                  <th className="p-3">Mapped Account</th>
                  <th className="p-3 text-right">Amount (৳)</th>
                  <th className="p-3">Owner</th>
                  <th className="p-3">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {parsedRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="p-3 font-semibold text-slate-700">{row.date}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          row.type === 'expense'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {row.type}
                      </span>
                    </td>

                    {/* Mapped Category Select */}
                    <td className="p-3">
                      <select
                        value={row.matchedCategoryId}
                        onChange={(e) => {
                          const updated = [...parsedRows];
                          updated[idx].matchedCategoryId = e.target.value;
                          setParsedRows(updated);
                        }}
                        className="px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.group})
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Mapped Account Select */}
                    <td className="p-3">
                      <select
                        value={row.matchedAccountId}
                        onChange={(e) => {
                          const updated = [...parsedRows];
                          updated[idx].matchedAccountId = e.target.value;
                          setParsedRows(updated);
                        }}
                        className="px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                      >
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="p-3 text-right font-bold text-slate-900">
                      {formatCurrency(row.amount)}
                    </td>

                    <td className="p-3 text-slate-600">
                      {row.ownerName || <span className="text-slate-300">&mdash;</span>}
                    </td>

                    <td className="p-3 text-slate-500 max-w-xs truncate">
                      {row.note || <span className="text-slate-300 italic">No note</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
