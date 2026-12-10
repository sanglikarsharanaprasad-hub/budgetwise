import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Transaction } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';
import { exportMonthlyCSV, exportMonthlyPDF } from '../utils/exportStatements';

export function Analytics() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    if (!user) return;
    supabase
      .from('transactions')
      .select('*')
      .then(({ data }) => setTransactions(data ?? []));
  }, [user]);

  const categoryMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] ?? 0) + Number(t.amount);
    });

  const chartData = Object.entries(categoryMap).map(([category, amount]) => ({
    category,
    amount,
  }));

  const monthlyCount = transactions.filter((t) => t.date.startsWith(selectedMonth)).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Spending Analytics</h1>
          <p className="text-sm text-slate-500">Category-wise expense breakdown & monthly statements</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-xl p-2 shadow-xs">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Statement Month"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-700"
          />
          <button
            type="button"
            onClick={() => exportMonthlyCSV(transactions, selectedMonth)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export CSV ({monthlyCount})
          </button>
          <button
            type="button"
            onClick={() => exportMonthlyPDF(transactions, selectedMonth, user?.email)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Expenses by Category (INR)</h2>
        {chartData.length === 0 ? (
          <p className="text-sm text-slate-500 py-12 text-center">
            Add expense transactions to view category analytics.
          </p>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: number) => formatINR(value)} />
                <Bar dataKey="amount" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
