import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AddExpenseFab from '../components/AddExpenseFab'
import DateGroupSection from '../components/DateGroupSection'
import EmptyState from '../components/EmptyState'
import ExpenseListItem from '../components/ExpenseListItem'
import LoadingSkeleton from '../components/LoadingSkeleton'
import { useToast } from '../context/toastContext'
import { categories } from '../data/mockData'
import { addExpense, deleteExpense, getExpenses } from '../data/storage'

const CATEGORY_META = {
  food: { icon: 'restaurant', colorClass: 'text-chart-food' },
  transport: { icon: 'directions_car', colorClass: 'text-chart-transport' },
  shopping: { icon: 'shopping_bag', colorClass: 'text-chart-shopping' },
  bills: { icon: 'receipt_long', colorClass: 'text-chart-bills' },
  others: { icon: 'category', colorClass: 'text-chart-others' },
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

function formatInr(amount) {
  return `₹${inrFormatter.format(amount)}`
}

function escapeCsvCell(value) {
  const str = String(value ?? '')
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDateGroupLabel(dateStr, today) {
  const todayKey = toDateKey(today)
  if (dateStr === todayKey) return 'Today'

  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (dateStr === toDateKey(yesterday)) return 'Yesterday'

  const [year, month, day] = dateStr.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(parsed)
}

export default function ExpenseList() {
  const { showToast } = useToast()
  const [today] = useState(() => new Date())
  const [expenses, setExpenses] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [expenseToDelete, setExpenseToDelete] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setExpenses(getExpenses())
      setIsLoading(false)
    }, 220)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!expenseToDelete) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setExpenseToDelete(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [expenseToDelete])

  function handleConfirmDelete() {
    if (!expenseToDelete) return
    const deletedSnapshot = { ...expenseToDelete }
    deleteExpense(deletedSnapshot.id)
    setExpenses((prev) => prev.filter((item) => item.id !== deletedSnapshot.id))
    setExpenseToDelete(null)

    showToast('Expense deleted', {
      actionLabel: 'Undo',
      onAction: () => {
        addExpense(deletedSnapshot)
        setExpenses(getExpenses())
      },
    })
  }

  if (isLoading) {
    return (
      <>
        <LoadingSkeleton variant="list" />
        <AddExpenseFab to="/expenses/new" ariaLabel="Add expense" />
      </>
    )
  }

  const categoryNameById = Object.fromEntries(
    categories.map((category) => [category.id, category.name]),
  )

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredExpenses = expenses
    .filter((expense) => {
      const matchesCategory =
        selectedCategory === 'all' || expense.categoryId === selectedCategory
      const matchesNote =
        !normalizedQuery ||
        (expense.note ?? '').toLowerCase().includes(normalizedQuery)
      return matchesCategory && matchesNote
    })
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date)
      return b.createdAt.localeCompare(a.createdAt)
    })

  const groupedByDate = filteredExpenses.reduce((groups, expense) => {
    const existing = groups.find((group) => group.date === expense.date)
    if (existing) {
      existing.items.push(expense)
      existing.total += expense.amount
    } else {
      groups.push({
        date: expense.date,
        label: formatDateGroupLabel(expense.date, today),
        total: expense.amount,
        items: [expense],
      })
    }
    return groups
  }, [])

  function handleResetFilters() {
    setSearchQuery('')
    setSelectedCategory('all')
  }

  function handleExportCsv() {
    const storedExpenses = getExpenses()
    if (storedExpenses.length === 0) return

    const sorted = [...storedExpenses].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date)
      return (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    })

    const header = ['date', 'category', 'amount', 'note', 'paymentMethod'].join(
      ',',
    )
    const rows = sorted.map((expense) =>
      [
        escapeCsvCell(expense.date),
        escapeCsvCell(categoryNameById[expense.categoryId] ?? expense.categoryId),
        escapeCsvCell(expense.amount),
        escapeCsvCell(expense.note ?? ''),
        escapeCsvCell(expense.paymentMethod ?? ''),
      ].join(','),
    )

    const csvContent = [header, ...rows].join('\r\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'expenses.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    showToast('Exported expenses.csv')
  }

  const filteredTotal = filteredExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  )

  return (
    <div className="flex min-w-0 flex-col gap-gutter-lg md:gap-section">
      {/* Page Title */}
      <div className="flex flex-col gap-gutter-sm sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-label text-label-sm uppercase tracking-wider text-light-primary">
            Transactions
          </p>
          <h1 className="font-headline text-headline-md text-light-on-surface md:text-headline-lg">
            Expenses
          </h1>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-gutter-md sm:justify-end">
          <p className="font-label text-label-lg text-light-on-surface-variant tabular-nums">
            {filteredExpenses.length}{' '}
            {filteredExpenses.length === 1 ? 'expense' : 'expenses'} ·{' '}
            {formatInr(filteredTotal)}
          </p>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={expenses.length === 0}
            className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant/60 bg-light-surface-container-lowest px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low active:scale-95 disabled:pointer-events-none disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Search Bar & Category Filter Chips */}
      <section
        aria-label="Search and filter expenses"
        className="flex min-w-0 flex-col gap-gutter-md lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex min-w-0 items-center gap-gutter-md rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest px-gutter-lg py-gutter-md shadow-sm transition-colors duration-state-change ease-state-change focus-within:border-light-primary lg:w-full lg:max-w-sm">
          <span
            className="material-symbols-outlined shrink-0 text-title-lg text-light-on-surface-variant"
            aria-hidden="true"
          >
            search
          </span>
          <label htmlFor="expense-search" className="sr-only">
            Search expenses by note
          </label>
          <input
            id="expense-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search notes"
            className="min-w-0 w-full border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-0"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter by category"
          className="no-scrollbar flex max-w-full items-center gap-gutter-sm overflow-x-auto pb-gutter-xs md:flex-wrap md:overflow-visible md:pb-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 rounded-full border px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change active:scale-95 ${
              selectedCategory === 'all'
                ? 'border-light-primary bg-light-primary text-light-on-primary'
                : 'border-light-outline-variant/60 bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            All
          </button>

          {categories.map((category) => {
            const isSelected = selectedCategory === category.id
            const meta = CATEGORY_META[category.id] ?? CATEGORY_META.others

            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category.id)}
                className={`inline-flex shrink-0 items-center gap-gutter-xs rounded-full border px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change active:scale-95 ${
                  isSelected
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant/60 bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-title-md ${
                    isSelected ? 'text-light-on-primary' : meta.colorClass
                  }`}
                  aria-hidden="true"
                >
                  {meta.icon}
                </span>
                <span>{category.name}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Date-Grouped Expense List or Empty State */}
      {groupedByDate.length === 0 ? (
        expenses.length === 0 ? (
          <EmptyState
            icon="receipt_long"
            title="No expenses yet"
            description="Add your first expense to start tracking."
            actionLabel="Add expense"
            actionTo="/expenses/new"
          />
        ) : (
          <EmptyState
            icon="search_off"
            title="No matching expenses"
            description="Try a different note keyword, clear your filters, or add a new expense."
            action={
              <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center rounded-full border border-light-outline-variant/60 bg-light-surface-container-lowest px-gutter-xl py-gutter-md font-title text-title-md text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low active:scale-95"
                >
                  Clear filters
                </button>
                <Link
                  to="/expenses/new"
                  className="inline-flex items-center justify-center rounded-full bg-light-primary px-gutter-xl py-gutter-md font-title text-title-md text-light-on-primary shadow-md transition-all duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95"
                >
                  Add expense
                </Link>
              </div>
            }
          />
        )
      ) : (
        <div className="flex min-w-0 flex-col gap-gutter-lg md:gap-section">
          {groupedByDate.map((group) => (
            <DateGroupSection
              key={group.date}
              label={group.label}
              subtotal={formatInr(group.total)}
              listClassName="grid grid-cols-1 gap-gutter-sm md:grid-cols-2 md:gap-gutter-md lg:grid-cols-3"
            >
              {group.items.map((expense) => (
                <ExpenseListItem
                  key={expense.id}
                  expense={expense}
                  categoryName={categoryNameById[expense.categoryId]}
                  subtitle={categoryNameById[expense.categoryId]}
                  to={`/expenses/edit/${expense.id}`}
                  onDelete={setExpenseToDelete}
                />
              ))}
            </DateGroupSection>
          ))}
        </div>
      )}

      <AddExpenseFab to="/expenses/new" ariaLabel="Add expense" />

      {expenseToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/40 p-page-margin backdrop-blur-[1px]"
          onClick={() => setExpenseToDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            onClick={(event) => event.stopPropagation()}
            className="flex w-full max-w-sm flex-col gap-gutter-lg rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest p-section shadow-lg"
          >
            <div className="flex items-start gap-gutter-md">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-light-error-container text-light-error"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined">delete</span>
              </span>
              <div className="flex min-w-0 flex-col gap-gutter-xs">
                <h2
                  id="delete-dialog-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  Delete expense?
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Note:{' '}
                  <span className="font-semibold text-light-on-surface">
                    {expenseToDelete.note?.trim() ||
                      categoryNameById[expenseToDelete.categoryId] ||
                      'Untitled expense'}
                  </span>
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Amount:{' '}
                  <span className="font-semibold text-light-on-surface tabular-nums">
                    {formatInr(expenseToDelete.amount)}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setExpenseToDelete(null)}
                className="rounded-full border border-light-outline-variant/60 bg-light-surface-container-lowest px-gutter-xl py-gutter-sm font-label text-label-lg text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low active:scale-95"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-full bg-light-error px-gutter-xl py-gutter-sm font-label text-label-lg text-light-on-error shadow-sm transition-opacity duration-state-change ease-state-change hover:opacity-90 active:scale-95"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
