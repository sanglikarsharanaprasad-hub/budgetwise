
import { useEffect, useState, FormEvent } from 'react';
import { Plus, Trash2, CalendarDays, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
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
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function fetchGoals() {
    if (!user) return;

    const { data, error } = await supabase
      .from('savings_goals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setGoals(data ?? []);
    }
  }

  useEffect(() => {
    fetchGoals();
  }, [user]);

  // Calculate days remaining without timezone-related date shifts.
  const getDaysRemaining = (targetDate: string) => {
    const [year, month, day] = targetDate.split('-').map(Number);
    const deadlineDate = Date.UTC(year, month - 1, day);

    const now = new Date();
    const todayDate = Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    return Math.ceil((deadlineDate - todayDate) / (1000 * 60 * 60 * 24));
  };

  const getDeadlineStatus = (
    targetDate: string | null | undefined,
    completed: boolean
  ) => {
    if (completed) {
      return {
        label: 'Goal Completed',
        className: 'text-emerald-700 bg-emerald-50',
        icon: <CheckCircle2 className="w-4 h-4" />,
      };
    }

    if (!targetDate) {
      return {
        label: 'No deadline set',
        className: 'text-slate-600 bg-slate-100',
        icon: <CalendarDays className="w-4 h-4" />,
      };
    }

    const days = getDaysRemaining(targetDate);

    if (days < 0) {
      return {
        label: `Overdue by ${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'}`,
        className: 'text-rose-700 bg-rose-50',
        icon: <AlertCircle className="w-4 h-4" />,
      };
    }

    if (days === 0) {
      return {
        label: 'Due today',
        className: 'text-amber-700 bg-amber-50',
        icon: <Clock className="w-4 h-4" />,
      };
    }

    return {
      label: `${days} days remaining`,
      className: 'text-blue-700 bg-blue-50',
      icon: <Clock className="w-4 h-4" />,
    };
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) return;

    const target = Number(targetAmount);
    const current = Number(currentAmount) || 0;

    if (
      !title.trim() ||
      !Number.isFinite(target) ||
      target <= 0 ||
      !Number.isFinite(current) ||
      current < 0
    ) {
      setErrorMsg('Please enter valid goal details and amounts.');
      return;
    }

    if (current > target) {
      setErrorMsg('Saved amount cannot be greater than the target amount.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    const { error } = await supabase.from('savings_goals').insert({
      user_id: user.id,
      title: title.trim(),
      target_amount: target,
      current_amount: current,
      deadline: deadline || null,
    });

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setTitle('');
      setTargetAmount('');
      setCurrentAmount('0');
      setDeadline('');
      await fetchGoals();
    }
  };

  const handleAddProgress = async (goal: SavingsGoal, addBy: number) => {
    const nextAmount = Math.min(
      Number(goal.target_amount),
      Number(goal.current_amount) + addBy
    );

    const { error } = await supabase
      .from('savings_goals')
      .update({ current_amount: nextAmount })
      .eq('id', goal.id);

    if (error) {
      setErrorMsg(error.message);
    } else {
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

    if (error) {
      setErrorMsg(error.message);
    } else {
      setGoals((prev) => prev.filter((g) => g.id !== id));
    }
  };

  const completedGoals = goals.filter(
    (g) => Number(g.current_amount) >= Number(g.target_amount)
  ).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Savings Goals
        </h1>
        <p className="text-sm text-slate-500">
          Track your savings progress and stay on schedule
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Goal Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Goals</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {goals.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Completed Goals</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {completedGoals}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Goals In Progress</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {goals.length - completedGoals}
          </p>
        </div>
      </div>

      {/* Create Goal Form */}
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
            min={new Date().toISOString().slice(0, 10)}
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'Creating...' : 'Create Goal'}
        </button>
      </form>

      {/* Savings Goal Cards */}
      {goals.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="font-medium text-slate-700">
            No savings goals yet
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Create your first savings goal to start tracking your progress.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((g) => {
            const target = Number(g.target_amount);
            const current = Number(g.current_amount);
            const remaining = Math.max(0, target - current);
            const completed = current >= target;

            const pct = target > 0
              ? Math.min(100, Math.round((current / target) * 100))
              : 0;

            const status = getDeadlineStatus(g.deadline, completed);

            return (
              <div
                key={g.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {g.title}
                    </h3>

                    {g.deadline && (
                      <p className="text-xs text-slate-500 mt-1">
                        Target date: {g.deadline}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(g.id)}
                    aria-label={`Delete ${g.title}`}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.className}`}>
                    {status.icon}
                    {status.label}
                  </span>
                </div>

                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-semibold text-slate-900">
                    {formatINR(current)} / {formatINR(target)}
                  </span>

                  <span className="font-semibold text-blue-700">
                    {pct}%
                  </span>
                </div>

                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      completed ? 'bg-emerald-600' : 'bg-blue-600'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Remaining amount</span>
                  <span className="font-semibold text-slate-700">
                    {formatINR(remaining)}
                  </span>
                </div>

                {!completed && (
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
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
