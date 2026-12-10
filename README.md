# BudgetWise — Smart Budget Planning & Expense Tracker

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=flat&logo=vercel)](https://budgetwise-qkyo.vercel.app)
[![Built With](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Vite-3178C6?style=flat&logo=typescript)](https://react.dev)
[![Backend](https://img.shields.io/badge/Backend-Supabase%20PostgreSQL%20%20RLS-3ECF8E?style=flat&logo=supabase)](https://supabase.com)
[![Course](https://img.shields.io/badge/REVA%20University-B25EA0304-1D4ED8?style=flat)](#)

**BudgetWise** is a full-stack personal finance web app for tracking `INR` income and expenses, managing monthly category budgets, tracking savings goals, and viewing real-time spending analytics. Built for the **Web and Mobile Application Development.

## Links

* **Live App:** [https://budgetwise-qkyo.vercel.app](https://budgetwise-qkyo.vercel.app)
* **GitHub:** [https://github.com/sanglikarsharanaprasad-hub/budgetwise](https://github.com/sanglikarsharanaprasad-hub/budgetwise)

## Key Features

* **Auth & Route Guards:** Email/password authentication via Supabase Auth, `AuthContext` session state, and `ProtectedRoute`.
* **Dashboard KPIs:** Real-time totals for income, expenses, available balance, monthly budget utilization (`%`), and recent activity.
* **Transactions (CRUD):** Create, list, and delete income/expense entries formatted with `Intl.NumberFormat('en-IN')` (`₹`).
* **Monthly Category Budgets:** Upsert monthly limits (`YYYY-MM`) per category with visual threshold progress bars.
* **Savings Goals:** Track target amounts, deadlines, completion percentages, and quick increments (`+ ₹500`, `+ ₹1,000`, `+ ₹2,000`).
* **Analytics:** Category-wise expense bar chart built with Recharts.
* **Row Level Security (RLS):** PostgreSQL policies enforce `auth.uid() = user_id` across user data.

## Tech Stack

| Layer | Stack |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 6, React Router DOM v7 |
| **UI & Charts** | Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, Recharts |
| **Backend & DB** | Supabase (PostgreSQL, Auth, PostgREST, RLS) |
| **Deployment** | Git, GitHub, Vercel (`vercel.json` SPA rewrites) |

## Project Structure

```text
budgetwise/
├── index.html
├── vercel.json
├── vite.config.ts
├── package.json
└── src/
    ├── main.tsx
    ├── index.css
    ├── App.tsx
    ├── lib/supabase.ts
    ├── context/AuthContext.tsx
    ├── types/finance.ts
    ├── utils/formatCurrency.ts
    ├── components/{Navbar,ProtectedRoute,StatCard}.tsx
    └── pages/{Login,Dashboard,Transactions,Budgets,SavingsGoals,Analytics}.tsx


## Run Locally or Build for Production

To run the project locally:

```bash
npm run dev
```

Starts the Vite development server at http://localhost:5173.

To build the project for production:

```bash
npm run build
```

Compiles TypeScript and generates the production-ready files in the `dist/` directory.


