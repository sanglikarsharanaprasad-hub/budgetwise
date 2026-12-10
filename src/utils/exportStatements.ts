import { Transaction } from '../types/finance';
import { formatINR } from './formatCurrency';

function filterByMonth(transactions: Transaction[], month: string): Transaction[] {
  return transactions
    .filter((tx) => tx.date.startsWith(month))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function exportMonthlyCSV(transactions: Transaction[], month: string): void {
  const monthly = filterByMonth(transactions, month);

  const totalIncome = monthly
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = monthly
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netSavings = totalIncome - totalExpense;

  const escapeCSV = (val: string | number) => {
    const str = String(val ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const rows: string[][] = [
    ['BudgetWise Monthly Financial Statement'],
    ['Statement Month', month],
    ['Total Income (INR)', totalIncome.toFixed(2)],
    ['Total Expenses (INR)', totalExpense.toFixed(2)],
    ['Net Balance (INR)', netSavings.toFixed(2)],
    [],
    ['Date', 'Title', 'Category', 'Type', 'Amount (INR)'],
    ...monthly.map((t) => [
      t.date,
      t.title,
      t.category,
      t.type.toUpperCase(),
      Number(t.amount).toFixed(2),
    ]),
  ];

  const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCSV).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `BudgetWise_Statement_${month}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportMonthlyPDF(
  transactions: Transaction[],
  month: string,
  userEmail?: string
): void {
  const monthly = filterByMonth(transactions, month);

  const totalIncome = monthly
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = monthly
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netSavings = totalIncome - totalExpense;

  const rowsHtml =
    monthly.length === 0
      ? `<tr><td colspan="5" style="text-align:center;padding:16px;color:#64748b;">No transactions recorded for ${month}.</td></tr>`
      : monthly
          .map(
            (t) => `
        <tr>
          <td>${t.date}</td>
          <td>${t.title.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
          <td>${t.category}</td>
          <td style="text-transform:capitalize;">${t.type}</td>
          <td style="text-align:right;font-weight:600;color:${
            t.type === 'income' ? '#059669' : '#e11d48'
          };">
            ${t.type === 'income' ? '+' : '-'}${formatINR(Number(t.amount))}
          </td>
        </tr>`
          )
          .join('');

  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) {
    alert('Please allow pop-ups in your browser to export the PDF statement.');
    return;
  }

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>BudgetWise Statement - ${month}</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; padding: 32px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px; }
          .brand { font-size: 22px; font-weight: 700; color: #1d4ed8; }
          .sub { font-size: 12px; color: #475569; margin-top: 4px; }
          .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
          .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; background: #f8fafc; }
          .card-label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600; }
          .card-val { font-size: 18px; font-weight: 700; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          th { background: #f1f5f9; text-align: left; padding: 10px 8px; border-bottom: 1px solid #cbd5e1; font-size: 12px; color: #334155; }
          td { padding: 9px 8px; border-bottom: 1px solid #e2e8f0; }
          .footer { margin-top: 28px; font-size: 11px; color: #64748b; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">BudgetWise</div>
            <div class="sub">Monthly Financial Statement • Period: <strong>${month}</strong></div>
          </div>
          <div style="text-align:right;font-size:12px;color:#475569;">
            <div>Account: ${userEmail ?? 'Authenticated User'}</div>
            <div>Generated: ${new Date().toLocaleDateString('en-IN')}</div>
          </div>
        </div>

        <div class="kpis">
          <div class="card">
            <div class="card-label">Total Income</div>
            <div class="card-val" style="color:#059669;">${formatINR(totalIncome)}</div>
          </div>
          <div class="card">
            <div class="card-label">Total Expenses</div>
            <div class="card-val" style="color:#e11d48;">${formatINR(totalExpense)}</div>
          </div>
          <div class="card">
            <div class="card-label">Net Monthly Balance</div>
            <div class="card-val" style="color:#0f172a;">${formatINR(netSavings)}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Category</th>
              <th>Type</th>
              <th style="text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>

        <div class="footer">Generated by BudgetWise — Smart Budget Planning & Expense Tracker</div>
        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}