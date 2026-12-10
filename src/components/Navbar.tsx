import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Wallet, LayoutDashboard, ArrowLeftRight, PiggyBank, Target, BarChart3, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { path: '/budgets', label: 'Budgets', icon: PiggyBank },
  { path: '/goals', label: 'Savings Goals', icon: Target },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export function Navbar() {
  const { pathname } = useLocation();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-slate-900">
          <span className="p-1.5 rounded-lg bg-blue-600 text-white">
            <Wallet className="w-4 h-4" />
          </span>
          <span>BudgetWise</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map(({ path, label, icon: Icon }) => {
            const active = pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {user?.email && (
            <span className="hidden sm:inline text-xs text-slate-500 truncate max-w-[160px]">
              {user.email}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      <div className="flex md:hidden overflow-x-auto border-t border-slate-100 px-2 py-1.5 gap-1 bg-slate-50">
        {navItems.map(({ path, label }) => (
          <Link
            key={path}
            to={path}
            className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
              pathname === path ? 'bg-blue-600 text-white' : 'text-slate-600'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>
    </header>
  );
}
