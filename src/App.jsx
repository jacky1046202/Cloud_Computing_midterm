import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownCircle,
  ArrowUpCircle,
  PlusCircle,
  Trash2,
  Wallet,
} from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

const STORAGE_KEY = 'personal-expense-tracker-data'

const typeOptions = [
  { label: 'Expense', value: 'expense' },
  { label: 'Income', value: 'income' },
]

const expenseCategories = [
  { label: 'Food', value: 'Food', color: '#f97316' },
  { label: 'Transport', value: 'Transport', color: '#38bdf8' },
  { label: 'Entertainment', value: 'Entertainment', color: '#c084fc' },
  { label: 'Shopping', value: 'Shopping', color: '#f472b6' },
  { label: 'Health', value: 'Health', color: '#34d399' },
  { label: 'Other', value: 'Other', color: '#fde047' },
]

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
})

const loadTransactions = () => {
  if (typeof window === 'undefined') return []
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Failed to parse stored transactions', error)
    return []
  }
}

const getId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const formatCurrency = (value) => currencyFormatter.format(value ?? 0)

function App() {
  const [transactions, setTransactions] = useState(loadTransactions)
  const [form, setForm] = useState({
    type: 'expense',
    category: expenseCategories[0].value,
    note: '',
    amount: '',
  })

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
  }, [transactions])

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, txn) => {
        if (txn.type === 'income') acc.income += txn.amount
        if (txn.type === 'expense') acc.expenses += txn.amount
        acc.balance = acc.income - acc.expenses
        return acc
      },
      { income: 0, expenses: 0, balance: 0 },
    )
  }, [transactions])

  const categoryTotals = useMemo(
    () =>
      expenseCategories.map((cat) => ({
        ...cat,
        value: transactions
          .filter((txn) => txn.type === 'expense' && txn.category === cat.value)
          .reduce((sum, txn) => sum + txn.amount, 0),
      })),
    [transactions],
  )

  const chartData = categoryTotals.filter((entry) => entry.value > 0)

  const handleFormChange = (field, value) => {
    setForm((prev) => {
      if (field === 'type') {
        return {
          ...prev,
          type: value,
          category: value === 'expense' ? expenseCategories[0].value : 'Income',
        }
      }

      return {
        ...prev,
        [field]: value,
      }
    })
  }

  const handleAddTransaction = (event) => {
    event.preventDefault()
    const amountValue = Number(form.amount)
    if (!amountValue || amountValue <= 0) return

    const newTransaction = {
      id: getId(),
      type: form.type,
      category: form.type === 'expense' ? form.category : 'Income',
      note: form.note.trim() || (form.type === 'income' ? 'Income' : form.category),
      amount: amountValue,
      createdAt: new Date().toISOString(),
    }

    setTransactions((prev) => [newTransaction, ...prev])
    setForm((prev) => ({
      ...prev,
      note: '',
      amount: '',
      category: prev.type === 'expense' ? prev.category : 'Income',
    }))
  }

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((txn) => txn.id !== id))
  }

  return (
    <div className="min-h-screen bg-background text-white py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex flex-col gap-2">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Personal Expense Tracker</p>
          <h1 className="text-3xl md:text-4xl font-semibold text-white">Stay on top of your spending</h1>
          <p className="text-slate-400 max-w-2xl">
            Track income, expenses, and understand where your money goes with a minimalist dark interface.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-card p-6 shadow-glow border border-white/5">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-white/5 p-3">
                <Wallet className="text-accent" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-wide text-slate-400">Balance</p>
                <p className="text-2xl font-semibold">{formatCurrency(totals.balance)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-card p-6 shadow-glow border border-white/5">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-white/5 p-3">
                <ArrowUpCircle className="text-income" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-wide text-slate-400">Income</p>
                <p className="text-2xl font-semibold text-income">{formatCurrency(totals.income)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-card p-6 shadow-glow border border-white/5">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-white/5 p-3">
                <ArrowDownCircle className="text-expense" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-wide text-slate-400">Expenses</p>
                <p className="text-2xl font-semibold text-expense">{formatCurrency(totals.expenses)}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl bg-card/60 backdrop-blur p-6 border border-white/5 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Add Transaction</h2>
              <PlusCircle className="text-accent" />
            </div>
            <form className="space-y-4" onSubmit={handleAddTransaction}>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm text-slate-400">Type</label>
                  <div className="grid grid-cols-2 rounded-2xl bg-white/5 p-1 text-sm font-medium">
                    {typeOptions.map((option) => {
                      const isActive = form.type === option.value
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => handleFormChange('type', option.value)}
                          className={`rounded-2xl border px-4 py-2 transition ${
                            isActive
                              ? 'border-accent/70 bg-accent/20 text-white shadow-glow'
                              : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          {option.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {form.type === 'expense' ? (
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400">Category</label>
                    <select
                      value={form.category}
                      onChange={(event) => handleFormChange('category', event.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      {expenseCategories.map((category) => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400">Category</label>
                    <div className="rounded-xl border border-white/10 px-4 py-3 text-slate-300 bg-white/5">Income</div>
                  </div>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm text-slate-400">Amount</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amount}
                    onChange={(event) => handleFormChange('amount', event.target.value)}
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent"
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-slate-400">Note</label>
                  <input
                    type="text"
                    value={form.note}
                    onChange={(event) => handleFormChange('note', event.target.value)}
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent"
                    placeholder="E.g. Coffee, Salary"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-accent/20 border border-accent/40 text-accent font-semibold py-3 hover:bg-accent/30 transition"
              >
                Add Transaction
              </button>
            </form>
          </section>

          <section className="rounded-3xl bg-card/60 backdrop-blur p-6 border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Spending Breakdown</h2>
              <span className="text-sm text-slate-400">by category</span>
            </div>
            {chartData.length ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} dataKey="value" nameKey="label" innerRadius={70} outerRadius={110} paddingAngle={6}>
                      {chartData.map((entry) => (
                        <Cell key={`${entry.label}-${entry.value}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f111a',
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.05)',
                        color: '#e2e8f0',
                      }}
                      labelStyle={{ color: '#94a3b8' }}
                      itemStyle={{ color: '#e2e8f0' }}
                      formatter={(value, name) => [formatCurrency(value), name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-72 flex items-center justify-center text-slate-500 border border-dashed border-white/10 rounded-2xl">
                No expense data yet
              </div>
            )}
            <div className="grid gap-3">
              {categoryTotals
                .filter((category) => category.value > 0)
                .map((category) => (
                  <div key={category.value} className="flex items-center justify-between text-sm text-slate-300">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: category.color }} />
                      {category.label}
                    </div>
                    <span>{formatCurrency(category.value)}</span>
                  </div>
                ))}
            </div>
          </section>
        </div>

        <section className="rounded-3xl bg-card/60 backdrop-blur p-6 border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Transaction History</h2>
            <span className="text-sm text-slate-400">{transactions.length} items</span>
          </div>
          {transactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-slate-500">
              No transactions yet. Start by logging an expense or income above.
            </div>
          ) : (
            <ul className="space-y-3">
              {transactions.map((txn) => (
                <li
                  key={txn.id}
                  className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 px-4 py-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`rounded-full p-3 ${
                        txn.type === 'income' ? 'bg-income/20 text-income' : 'bg-expense/20 text-expense'
                      }`}
                    >
                      {txn.type === 'income' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
                    </div>
                    <div>
                      <p className="font-medium">{txn.note}</p>
                      <p className="text-sm text-slate-400">
                        {txn.type === 'income' ? 'Income' : txn.category} {' '}
                        {new Date(txn.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`font-semibold ${
                        txn.type === 'income' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {txn.type === 'income' ? '+' : '-'}
                      {formatCurrency(txn.amount)}
                    </span>
                    <button
                      onClick={() => handleDelete(txn.id)}
                      className="rounded-full bg-white/5 p-2 text-slate-400 hover:text-white hover:bg-white/10 transition"
                      aria-label="Delete transaction"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

export default App
