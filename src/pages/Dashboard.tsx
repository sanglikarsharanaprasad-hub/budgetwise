import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Transaction, Budget } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';
import { StatCard } from '../components/StatCard';

export function Dashboard() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  const currentMonth = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    if (!user) return;

    async function loadDashboard() {
      setLoading(true);
      const [{ data: txData }, { data: budgetData }] = await Promise.all([
        supabase
          .from('transactions')
          .select('*')
          .order('date', { ascending: false })
          .limit(20),
        supabase.from('budgets').select('*').eq('month', currentMonth),
      ]);

      setTransactions(txData ?? []);
      setBudgets(budgetData ?? []);
      setLoading(false);
    }

    loadDashboard();
  }, [user, currentMonth]);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpense;

  const totalBudgetLimit = budgets.reduce((sum, b) => sum + Number(b.monthly_limit), 0);
  const monthlyExpense = transactions
    .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonth))
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const budgetUsagePct =
    totalBudgetLimit > 0 ? Math.min(100, Math.round((monthlyExpense / totalBudgetLimit) * 100)) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">
            Real-time overview of your income, expenses, and monthly budget health ({currentMonth})
          </p>
        </div>
        <Link
          to="/transactions"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Transaction
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Income"
          value={formatINR(totalIncome)}
          icon={TrendingUp}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <StatCard
          title="Total Expenses"
          value={formatINR(totalExpense)}
          icon={TrendingDown}
          accentClass="bg-rose-50 text-rose-700"
        />
        <StatCard
          title="Available Balance"
          value={formatINR(balance)}
          icon={Wallet}
          accentClass="bg-blue-50 text-blue-700"
        />
        <StatCard
          title="Monthly Budget Used"
          value={`${budgetUsagePct}%`}
          subtitle={
            totalBudgetLimit > 0
              ? `${formatINR(monthlyExpense)} of ${formatINR(totalBudgetLimit)}`
              : 'No monthly budget set yet'
          }
          icon={PiggyBank}
          accentClass="bg-amber-50 text-amber-700"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Transactions</h2>
          <Link to="/transactions" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500 py-6 text-center">Loading transactions...</p>
        ) : transactions.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No transactions yet — head to the Transactions tab to record your first entry.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {transactions.slice(0, 6).map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-900">{tx.title}</p>
                  <p className="text-xs text-slate-500">
                    {tx.category} · {tx.date}
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}
                  {formatINR(Number(tx.amount))}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}