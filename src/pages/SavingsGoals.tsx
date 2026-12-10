
import { useEffect, useState, FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { SavingsGoal } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';

export function SavingsGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [deadline, setDeadline] = useState('');

  async function fetchGoals() {
    if (!user) return;
    const { data } = await supabase
      .from('savings_goals')
      .select('*')
      .order('created_at', { ascending: false });

    setGoals(data ?? []);
  }

  useEffect(() => {
    fetchGoals();
  }, [user]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const target = Number(targetAmount);
    const current = Number(currentAmount) || 0;

    if (!title.trim() || target <= 0) return;

    const { error } = await supabase.from('savings_goals').insert({
      user_id: user.id,
      title: title.trim(),
      target_amount: target,
      current_amount: current,
      deadline: deadline || null,
    });

    if (!error) {
      setTitle('');
      setTargetAmount('');
      setCurrentAmount('0');
      setDeadline('');
      fetchGoals();
    }
  };

  const handleAddProgress = async (goal: SavingsGoal, addBy: number) => {
    const nextAmount = Math.max(
      0,
      Number(goal.current_amount) + addBy
    );

    const { error } = await supabase
      .from('savings_goals')
      .update({ current_amount: nextAmount })
      .eq('id', goal.id);

    if (!error) {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goal.id
            ? { ...g, current_amount: nextAmount }
            : g
        )
      );
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('savings_goals')
      .delete()
      .eq('id', id);

    if (!error) {
      setGoals((prev) => prev.filter((g) => g.id !== id));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Savings Goals
        </h1>
        <p className="text-sm text-slate-500">
          Track progress toward target amounts
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Goal Name
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Emergency Fund"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Target (INR)
          </label>
          <input
            type="number"
            required
            min="1"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            placeholder="20000"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Saved So Far (INR)
          </label>
          <input
            type="number"
            min="0"
            value={currentAmount}
            onChange={(e) => setCurrentAmount(e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Target Date
          </label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Goal
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map((g) => {
          const pct = Math.min(
            100,
            Math.round(
              (Number(g.current_amount) / Number(g.target_amount)) * 100
            )
          );

          return (
            <div
              key={g.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {g.title}
                  </h3>

                  {g.deadline && (
                    <p className="text-xs text-slate-500">
                      Target date: {g.deadline}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleDelete(g.id)}
                  className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-baseline justify-between text-sm">
                <span className="font-semibold text-slate-900">
                  {formatINR(Number(g.current_amount))} /{' '}
                  {formatINR(Number(g.target_amount))}
                </span>

                <span className="font-medium text-blue-700">
                  {pct}%
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex gap-2 pt-1 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleAddProgress(g, 500)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800 cursor-pointer"
                >
                  + ₹500
                </button>

                <button
                  type="button"
                  onClick={() => handleAddProgress(g, 1000)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800 cursor-pointer"
                >
                  + ₹1,000
                </button>

                <button
                  type="button"
                  onClick={() => handleAddProgress(g, 2000)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800 cursor-pointer"
                >
                  + ₹2,000
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}