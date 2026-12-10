import { useEffect, useMemo, useState, FormEvent } from 'react';
import { Trash2, Plus, Search, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Transaction, TransactionType } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';

const CATEGORIES = [
  'Food & Mess',
  'Travel',
  'Hostel & Rent',
  'Academics',
  'Medical',
  'Fitness',
  'Salary / Allowance',
  'Other',
];

export function Transactions() {
  const { user } = useAuth();

  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  async function fetchTransactions() {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setItems(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchTransactions();
  }, [user]);

  // Apply search and filters
  const filteredItems = useMemo(() => {
    return items.filter((tx) => {
      const matchesSearch = tx.title
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());

      const matchesType =
        typeFilter === 'all' || tx.type === typeFilter;

      const matchesCategory =
        categoryFilter === 'all' || tx.category === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [items, searchTerm, typeFilter, categoryFilter]);

  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) return;

    const numericAmount = Number(amount);

    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Please enter a valid title and amount.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    const { error } = await supabase.from('transactions').insert({
      user_id: user.id,
      title: title.trim(),
      amount: numericAmount,
      type,
      category,
      date,
    });

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setTitle('');
      setAmount('');
      await fetchTransactions();
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg(null);

    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Transactions
        </h1>
        <p className="text-sm text-slate-500">
          Record and manage your income and expenses
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          Error: {errorMsg}
        </div>
      )}

      {/* Add Transaction Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Mess meal or Metro pass"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Amount (INR)
          </label>
          <input
            type="number"
            required
            min="1"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="250"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Type
          </label>
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value as TransactionType)
            }
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Category
          </label>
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
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Date
          </label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="sm:col-span-2 lg:col-span-6 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'Saving...' : 'Add Transaction'}
        </button>
      </form>

      {/* Transactions List */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All Transactions
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Showing {filteredItems.length} of {items.length} transactions
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search transactions..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50"
          >
            <X className="w-4 h-4" />
            Clear Filters
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            Loading...
          </p>
        ) : filteredItems.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            {items.length === 0
              ? 'No transactions recorded yet.'
              : 'No transactions match your search or filters.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredItems.map((tx) => (
              <div
                key={tx.id}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    {tx.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {tx.category} • {tx.date} •{' '}
                    <span className="capitalize">{tx.type}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-sm font-semibold ${
                      tx.type === 'income'
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatINR(Number(tx.amount))}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDelete(tx.id)}
                    aria-label="Delete transaction"
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}