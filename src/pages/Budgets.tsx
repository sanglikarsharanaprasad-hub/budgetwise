import { useEffect, useState, FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Budget, Transaction } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';

const CATEGORIES = ['Food & Mess', 'Travel', 'Hostel & Rent', 'Academics', 'Medical', 'Fitness', 'Other'];

export function Budgets() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expenses, setExpenses] = useState<Transaction[]>([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [limitAmount, setLimitAmount] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadData() {
    if (!user) return;
    const [{ data: bData }, { data: tData }] = await Promise.all([
      supabase.from('budgets').select('*').eq('month', month),
      supabase.from('transactions').select('*').eq('type', 'expense'),
    ]);
    setBudgets(bData ?? []);
    setExpenses(tData ?? []);
  }

  useEffect(() => {
    loadData();
  }, [user, month]);

  const handleSaveBudget = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const limit = Number(limitAmount);
    if (limit <= 0) return;

    setSaving(true);
    const { error } = await supabase.from('budgets').upsert(
      {
        user_id: user.id,
        category,
        monthly_limit: limit,
        month,
      },
      { onConflict: 'user_id,category,month' }
    );
    setSaving(false);

    if (!error) {
      setLimitAmount('');
      loadData();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('budgets').delete().eq('id', id);
    if (!error) {
      setBudgets((prev) => prev.filter((b) => b.id !== id));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Monthly Budgets</h1>
          <p className="text-sm text-slate-500">Compare spending against category limits</p>
        </div>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        />
      </div>

      <form
        onSubmit={handleSaveBudget}
        className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Monthly Limit (INR)</label>
          <input
            type="number"
            required
            min="1"
            step="0.01"
            value={limitAmount}
            onChange={(e) => setLimitAmount(e.target.value)}
            placeholder="5000"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Budget'}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {budgets.map((b) => {
          const spent = expenses
            .filter((t) => t.category === b.category && t.date.startsWith(month))
            .reduce((sum, t) => sum + Number(t.amount), 0);
          const pct = Math.min(100, Math.round((spent / Number(b.monthly_limit)) * 100));
          const overBudget = spent > Number(b.monthly_limit);

          return (
            <div key={b.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">{b.category}</h3>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                {formatINR(spent)} spent of {formatINR(Number(b.monthly_limit))} ({pct}%)
              </p>
              <div className="w-full h-2.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all ${
                    overBudget
                      ? 'bg-rose-600'
                      : pct >= 80
                        ? 'bg-amber-500'
                        : 'bg-blue-600'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}