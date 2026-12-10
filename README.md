# BudgetWise (B25EA0304)

A personal finance and student expense tracking web application built with **React**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Features

- **Transactions Management:** Log, categorize, and track income and expenses in INR across categories (`Food & Mess`, `Travel`, `Hostel & Rent`, `Academics`, `Medical`, `Fitness`, `Salary / Allowance`, `Other`).
- **Monthly Budgets:** Set category-wise monthly spending limits with dynamic progress bars:
  - **Blue (`< 80%`):** Within safe budget range
  - **Amber (`>= 80%`):** Approaching monthly limit warning
  - **Rose (`> 100%`):** Over budget alert
- **Savings Goals:** Create and track progress toward personal savings targets.
- **Authentication & Cloud Sync:** User-scoped data persistence powered by Supabase Auth and PostgreSQL (`transactions`, `budgets`, and `savings_goals` tables).

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Backend / Database:** Supabase (Auth + PostgreSQL)

