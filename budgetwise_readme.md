# BudgetWise — Smart Budget Planning & Expense Tracker

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=flat&logo=vercel)](https://budgetwise-qkyo.vercel.app)
[![Built With](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Vite-3178C6?style=flat&logo=typescript)](https://react.dev)
[![Backend](https://img.shields.io/badge/Backend-Supabase%20PostgreSQL%20%2B%20RLS-3ECF8E?style=flat&logo=supabase)](https://supabase.com)
[![Course](https://img.shields.io/badge/REVA%20University-B25EA0304-1D4ED8?style=flat)](#)

**BudgetWise** is a full-stack, responsive personal finance and budget management web application designed to help students and individuals track daily income and expenses in Indian Rupees (`INR`), enforce monthly category spending limits, monitor savings goals, and visualize spending patterns in real time.

> Developed as part of the **Web and Mobile Application Development (`B25EA0304`)** Semester End Examination at the **School of Computer Science and Engineering, REVA University, Bengaluru**.

---

## Live Links

* **Live Application:** [https://budgetwise-qkyo.vercel.app](https://budgetwise-qkyo.vercel.app)
* **GitHub Repository:** [https://github.com/sanglikarsharanaprasad-hub/budgetwise](https://github.com/sanglikarsharanaprasad-hub/budgetwise)

---

## Key Features

* **Secure User Authentication:** Email and password sign-up/sign-in powered by Supabase Auth, centralized React session management (`AuthContext`), and client-side route protection (`ProtectedRoute`).
* **Real-Time Financial Dashboard:** Instant KPI summaries displaying **Total Income**, **Total Expenses**, **Available Balance**, and **Monthly Budget Utilization (%)**, alongside recent activity.
* **Transactions Management (CRUD):** Record, categorize, view, and delete income and expense entries formatted cleanly in Indian Rupees (`₹`) using `Intl.NumberFormat('en-IN')`.
* **Monthly Category Budgets:** Set and update monthly spending limits per category (`YYYY-MM`) using conflict-free database upserts, complete with visual progress bars that highlight warning and over-budget thresholds.
* **Savings Goals Tracker:** Define target amounts and deadlines with completion percentages and one-click incremental contribution buttons (`+ ₹500`, `+ ₹1,000`, `+ ₹2,000`).
* **Interactive Expense Analytics:** Visual category-wise expense breakdown rendered with responsive Recharts bar charts.
* **Database-Level Data Isolation:** PostgreSQL **Row Level Security (RLS)** ensures every user can read and modify only their own records (`auth.uid() = user_id`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 6, React Router DOM v7 |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React |
| **Data Visualization** | Recharts (`ResponsiveContainer`, `BarChart`) |
| **Backend & Database** | Supabase (PostgreSQL, Supabase Auth, PostgREST, Row Level Security) |
| **Deployment & CI/CD** | Git, GitHub, Vercel (with SPA rewrite rules in `vercel.json`) |

---

## Project Structure

```text
budgetwise/
├── index.html                   # Root HTML entry point
├── vercel.json                  # SPA rewrite rules for client-side routing
├── vite.config.ts               # Vite + React + Tailwind v4 configuration
├── package.json                 # Dependencies and build scripts
└── src/
    ├── main.tsx                 # React DOM entry point
    ├── index.css                # Tailwind CSS v4 imports & base styles
    ├── App.tsx                  # Route definitions & layout shell
    ├── lib/
    │   └── supabase.ts          # Typed Supabase client initialization
    ├── context/
    │   └── AuthContext.tsx      # Auth session state & signOut helper
    ├── types/
    │   └── finance.ts           # TypeScript interfaces (Transaction, Budget, SavingsGoal)
    ├── utils/
    │   └── formatCurrency.ts    # INR currency formatting helpers
    ├── components/
    │   ├── Navbar.tsx           # Responsive navigation bar
    │   ├── ProtectedRoute.tsx   # Authenticated route guard
    │   └── StatCard.tsx         # Reusable Dashboard KPI card
    └── pages/
        ├── Login.tsx            # Sign-in and account registration
        ├── Dashboard.tsx        # Financial overview & recent transactions
        ├── Transactions.tsx     # Income & expense CRUD workflow
        ├── Budgets.tsx          # Monthly category limit management
        ├── SavingsGoals.tsx     # Goal creation & quick-increment tracking
        └── Analytics.tsx        # Category-wise expense bar chart
```

---

## Database Schema & Security

BudgetWise uses three normalized PostgreSQL tables in Supabase linked to `auth.users(id)` with `ON DELETE CASCADE`:

1. **`transactions`**: `id`, `user_id`, `title`, `amount`, `type` (`income` | `expense`), `category`, `date`, `created_at`
2. **`budgets`**: `id`, `user_id`, `category`, `monthly_limit`, `month` (`YYYY-MM`), `created_at` — enforces `UNIQUE (user_id, category, month)`
3. **`savings_goals`**: `id`, `user_id`, `title`, `target_amount`, `current_amount`, `deadline`, `created_at`

All tables have **Row Level Security (RLS)** enabled with policies enforcing `auth.uid() = user_id` across `SELECT`, `INSERT`, `UPDATE`, and `DELETE` operations.

---

## Local Setup & Installation

### Prerequisites
* Node.js (`v18+`) and `npm`
* A Supabase project with the schema and RLS policies initialized

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/sanglikarsharanaprasad-hub/budgetwise.git
   cd budgetwise
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**  
   Create a `.env` file in the root directory and add your Supabase project credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

5. **Build for production**
   ```bash
   npm run build
   ```

---

## Team & Module Contributions

| Role | Module Ownership | Key Responsibilities |
| :--- | :--- | :--- |
| **Member 1** (Sharanaprasad Basavaraj Sanglikar — `R25EH117`) | Team Lead, Backend, Auth & Deployment | PostgreSQL schema, RLS policies, Supabase Auth integration, route protection, and Vercel CI/CD |
| **Member 2** | UI Shell, Routing & Dashboard | Responsive navigation, React Router configuration, INR formatting utilities, and Dashboard KPI aggregations |
| **Member 3** | Transactions & Monthly Budgets | TypeScript data models, transaction CRUD forms, and monthly category budget upserts with progress tracking |
| **Member 4** | Savings Goals, Analytics & QA | Savings goal milestones, Recharts category visualizations, end-to-end testing, and documentation |

---

## Future Enhancements

* CSV and PDF monthly financial statement exports
* Automated recurring bills and allowance entries
* Custom date-range filtering and multi-month trend comparisons