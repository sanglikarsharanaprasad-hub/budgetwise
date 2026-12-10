# How to Use BudgetWise

Welcome to **BudgetWise**! This guide walks you through setting up your account, tracking daily income and expenses, managing monthly category budgets, and monitoring your savings goals.

---

## 1. Getting Started (Sign Up & Sign In)

1. Open the live web application at **[https://budgetwise-qkyo.vercel.app](https://budgetwise-qkyo.vercel.app)**.
2. If you are a new user, click **Don't have an account? Sign up** at the bottom of the login card.
3. Enter your **Email** and a **Password** (minimum 6 characters), then click **Sign Up**.
4. Once signed in, you are automatically redirected to your personal **Dashboard**. All your records are isolated to your account using PostgreSQL Row Level Security (RLS).

---

## 2. Understanding the Dashboard

The **Dashboard** gives you an instant financial snapshot for the current month:

* **Total Income:** Sum of all income entries recorded in your account.
* **Total Expenses:** Sum of all expense entries recorded in your account.
* **Available Balance:** Net remaining funds (`Total Income − Total Expenses`).
* **Monthly Budget Used:** Percentage of your combined monthly category limits spent so far.
* **Recent Transactions:** A quick feed of your latest recorded entries.

---

## 3. Recording Income & Expenses (Transactions)

1. Navigate to the **Transactions** tab in the top navigation bar.
2. Fill out the **Add Transaction** form:
   * **Title:** Short description (e.g., *Monthly Allowance*, *Mess Meal*, or *Metro Pass*).
   * **Amount (INR):** Enter the numeric amount in Indian Rupees (`₹`).
   * **Type:** Select **Income** or **Expense**.
   * **Category:** Choose the appropriate category (*Food & Mess*, *Travel*, *Hostel & Rent*, *Academics*, *Medical*, *Fitness*, *Salary / Allowance*, or *Other*).
   * **Date:** Select the transaction date (defaults to today).
3. Click **Add Transaction** to save it to the database.
4. To remove an incorrect entry, click the **trash icon** next to that transaction in the list.

---

## 4. Setting Monthly Category Budgets

1. Open the **Budgets** tab.
2. Select the target **Month** (`YYYY-MM`) using the month picker.
3. Choose a **Category**, enter your **Monthly Limit (INR)**, and click **Save Budget**.
   * *Tip:* Saving a new limit for an existing category in the same month automatically updates that category's limit without creating duplicates.
4. Monitor the progress bar on each category card:
   * **Blue:** Spending is comfortably within budget (`< 80%`).
   * **Amber:** Approaching your limit (`80% – 100%`).
   * **Red:** Over budget (`> 100%`).

---

## 5. Tracking Savings Goals

1. Navigate to the **Savings Goals** tab.
2. Enter a **Goal Title** (e.g., *Emergency Fund* or *New Laptop*), **Target Amount (INR)**, and an optional **Target Date**, then click **Create Goal**.
3. As you set money aside, use the quick-contribution buttons (**`+ ₹500`**, **`+ ₹1,000`**, or **`+ ₹2,000`**) on the goal card to update your saved progress immediately.

---

## 6. Viewing Expense Analytics

1. Click the **Analytics** tab in the top navigation bar.
2. Review the interactive **Category-Wise Expense Breakdown** bar chart, which aggregates your spending by category so you can quickly spot your highest expense areas.
3. Hover over any bar to inspect the exact Rupee (`₹`) total for that category.