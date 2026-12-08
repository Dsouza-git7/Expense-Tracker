import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AddExpenseFab from '../components/AddExpenseFab'
import EmptyState from '../components/EmptyState'
import ExpenseListItem from '../components/ExpenseListItem'
import LoadingSkeleton from '../components/LoadingSkeleton'
import SummaryCard from '../components/SummaryCard'
import { useToast } from '../context/toastContext'
import { categories } from '../data/mockData'
import {
  getExpenses,
  getMonthlyBudget,
  setMonthlyBudget,
} from '../data/storage'

const DONUT_RADIUS = 54
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS

const CATEGORY_CHART_COLOR = {
  food: 'text-chart-food',
  transport: 'text-chart-transport',
  shopping: 'text-chart-shopping',
  bills: 'text-chart-bills',
  others: 'text-chart-others',
}

const CATEGORY_DOT_COLOR = {
  food: 'bg-chart-food',
  transport: 'bg-chart-transport',
  shopping: 'bg-chart-shopping',
  bills: 'bg-chart-bills',
  others: 'bg-chart-others',
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

function formatInr(amount) {
  return `₹${inrFormatter.format(amount)}`
}

function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function toMonthKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

function formatMonthLabel(date) {
  return new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function formatExpenseDateLabel(dateStr, today) {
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

export default function Dashboard() {
  const { showToast } = useToast()
  const [now] = useState(() => new Date())
  const [expenses, setExpenses] = useState([])
  const [monthlyBudget, setBudgetState] = useState(20000)
  const [isEditingBudget, setIsEditingBudget] = useState(false)
  const [budgetInput, setBudgetInput] = useState('')
  const [budgetError, setBudgetError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setExpenses(getExpenses())
      setBudgetState(getMonthlyBudget())
      setIsLoading(false)
    }, 220)

    return () => clearTimeout(timer)
  }, [])

  function handleOpenBudgetEdit() {
    setBudgetInput(String(monthlyBudget))
    setBudgetError('')
    setIsEditingBudget(true)
  }

  function handleCancelBudgetEdit() {
    setIsEditingBudget(false)
    setBudgetError('')
  }

  function handleBudgetKeyDown(event) {
    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !/[\d.]/.test(event.key)
    ) {
      event.preventDefault()
    }
  }

  function handleBudgetPaste(event) {
    const pasted = (event.clipboardData?.getData('text') ?? '').trim()
    if (!/^\d*\.?\d*$/.test(pasted)) {
      event.preventDefault()
    }
  }

  function handleBudgetInputChange(event) {
    const nextValue = event.target.value
    if (!/^\d*\.?\d*$/.test(nextValue)) {
      return
    }
    setBudgetInput(nextValue)
    if (budgetError) {
      setBudgetError('')
    }
  }

  function handleBudgetSubmit(event) {
    event.preventDefault()
    const numeric = Number(budgetInput)
    if (!budgetInput.trim() || !Number.isFinite(numeric) || numeric <= 0) {
      setBudgetError('Enter a valid budget above ₹0.')
      return
    }

    const saved = setMonthlyBudget(numeric)
    if (saved === null) {
      setBudgetError('Enter a valid budget above ₹0.')
      return
    }

    setBudgetState(saved)
    setBudgetError('')
    setIsEditingBudget(false)
    showToast('Monthly budget updated')
  }

  if (isLoading) {
    return (
      <>
        <LoadingSkeleton variant="dashboard" />
        <AddExpenseFab to="/expenses/new" ariaLabel="Add expense" />
      </>
    )
  }

  const currentMonthKey = toMonthKey(now)
  const monthLabel = formatMonthLabel(now)

  const categoryNameById = Object.fromEntries(
    categories.map((category) => [category.id, category.name]),
  )

  const monthExpenses = expenses.filter((expense) =>
    expense.date.startsWith(currentMonthKey),
  )

  const totalSpent = monthExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  )
  const rawPercent =
    monthlyBudget > 0 ? (totalSpent / monthlyBudget) * 100 : 0
  const percentUsed = Math.round(rawPercent)
  const remaining = monthlyBudget - totalSpent

  let progressBarClassName = 'bg-light-inverse-primary'
  let badgeClassName =
    'bg-light-secondary-container text-light-on-secondary-container'
  if (rawPercent > 100) {
    progressBarClassName = 'bg-red-500'
    badgeClassName = 'bg-light-error-container text-light-on-error-container'
  } else if (rawPercent >= 80) {
    progressBarClassName = 'bg-amber-400'
    badgeClassName = 'bg-amber-100 text-amber-900'
  }

  const totalsByCategory = categories.map((category) => {
    const total = monthExpenses
      .filter((expense) => expense.categoryId === category.id)
      .reduce((sum, expense) => sum + expense.amount, 0)
    const percentage =
      totalSpent > 0 ? Math.round((total / totalSpent) * 100) : 0

    return {
      ...category,
      total,
      percentage,
    }
  })

  const sortedCategories = [...totalsByCategory].sort(
    (a, b) => b.total - a.total,
  )

  const { segments: donutSegments } = sortedCategories
    .filter((item) => item.total > 0)
    .reduce(
      (acc, item) => {
        const length = (item.total / totalSpent) * DONUT_CIRCUMFERENCE
        const segment = {
          ...item,
          dashArray: `${length.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`,
          dashOffset: (-acc.offset).toFixed(2),
        }
        return {
          offset: acc.offset + length,
          segments: [...acc.segments, segment],
        }
      },
      { offset: 0, segments: [] },
    )

  const donutAriaLabel =
    totalSpent > 0
      ? `Donut chart of spending by category: ${sortedCategories
          .filter((item) => item.total > 0)
          .map((item) => `${item.name} ${item.percentage}%`)
          .join(', ')}`
      : 'Donut chart showing no spending this month'

  const recentExpenses = [...monthExpenses]
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date)
      return b.createdAt.localeCompare(a.createdAt)
    })
    .slice(0, 3)

  return (
    <div className="flex min-w-0 flex-col gap-gutter-lg md:gap-section">
      {/* Page Title */}
      <div className="flex flex-col gap-gutter-xs sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-label text-label-sm uppercase tracking-wider text-light-primary">
            Overview
          </p>
          <h1 className="font-headline text-headline-md text-light-on-surface md:text-headline-lg">
            Welcome back, Namritha
          </h1>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {monthLabel} summary
        </p>
      </div>

      {/* Top Row: Budget Card + Category Donut */}
      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12 lg:items-stretch lg:gap-section">
        {/* Monthly Budget Summary Card */}
        <div className="min-w-0 lg:col-span-5">
          <SummaryCard
            label="Total spent this month"
            badge={`${percentUsed}% used`}
            badgeClassName={badgeClassName}
            value={formatInr(totalSpent)}
            subtitle={
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="tabular-nums">
                  of {formatInr(monthlyBudget)} monthly budget
                </span>
                {!isEditingBudget && (
                  <button
                    type="button"
                    onClick={handleOpenBudgetEdit}
                    aria-label="Edit monthly budget"
                    className="inline-flex items-center gap-1 rounded-full bg-light-on-primary/15 px-gutter-sm py-0.5 font-label text-label-sm text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-on-primary/25 active:scale-95"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      edit
                    </span>
                    <span>Edit</span>
                  </button>
                )}
              </div>
            }
            progress={totalSpent}
            progressMax={monthlyBudget}
            progressAriaLabel="Monthly budget spent"
            progressBarClassName={progressBarClassName}
            footerLeft={monthLabel}
            footerRight={
              remaining >= 0
                ? `${formatInr(remaining)} left`
                : `${formatInr(Math.abs(remaining))} over budget`
            }
            className="h-full"
          >
            {isEditingBudget && (
              <form
                onSubmit={handleBudgetSubmit}
                noValidate
                className="mt-gutter-sm flex flex-col gap-gutter-xs rounded-lg bg-light-on-primary/10 p-gutter-md"
              >
                <label
                  htmlFor="monthly-budget-input"
                  className="font-label text-label-sm text-light-on-primary/90"
                >
                  Monthly budget (₹)
                </label>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <div className="flex min-w-0 flex-1 items-center gap-gutter-xs rounded-lg bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-light-on-surface">
                    <span
                      className="font-headline text-title-md text-light-primary"
                      aria-hidden="true"
                    >
                      ₹
                    </span>
                    <input
                      id="monthly-budget-input"
                      type="text"
                      inputMode="decimal"
                      value={budgetInput}
                      onKeyDown={handleBudgetKeyDown}
                      onPaste={handleBudgetPaste}
                      onChange={handleBudgetInputChange}
                      placeholder="20000"
                      aria-invalid={Boolean(budgetError)}
                      aria-describedby={budgetError ? 'budget-error' : undefined}
                      className="min-w-0 w-full border-0 bg-transparent p-0 font-headline text-title-md text-light-on-surface tabular-nums placeholder:text-light-outline focus:outline-none focus:ring-0"
                    />
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="submit"
                      className="rounded-full bg-light-secondary-container px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-secondary-container transition-opacity duration-state-change ease-state-change hover:opacity-90 active:scale-95"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelBudgetEdit}
                      className="rounded-full bg-light-on-primary/15 px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-on-primary/25 active:scale-95"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
                {budgetError && (
                  <p
                    id="budget-error"
                    role="alert"
                    className="rounded-md bg-light-error-container px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-error-container"
                  >
                    {budgetError}
                  </p>
                )}
              </form>
            )}
          </SummaryCard>
        </div>

        {/* Spending by Category Donut Chart Card */}
        <section
          aria-labelledby="category-heading"
          className="min-w-0 lg:col-span-7"
        >
          <article className="flex h-full w-full flex-col justify-between gap-gutter-md rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest p-gutter-lg shadow-sm md:p-section">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="category-heading"
                className="font-headline text-title-lg text-light-on-surface"
              >
                Spending by category
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {sortedCategories.length}{' '}
                {sortedCategories.length === 1 ? 'category' : 'categories'}
              </span>
            </header>

            {totalSpent === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-gutter-md py-gutter-lg text-center">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  No spending recorded for {monthLabel} yet.
                </p>
                <Link
                  to="/expenses/new"
                  className="inline-flex items-center justify-center rounded-full bg-light-primary px-gutter-xl py-gutter-sm font-title text-title-md text-light-on-primary shadow-sm transition-all duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95"
                >
                  Add expense
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-gutter-lg sm:grid-cols-12 md:gap-gutter-xl">
                <div className="relative flex items-center justify-center sm:col-span-5">
                  <svg
                    viewBox="0 0 140 140"
                    className="h-32 w-32 -rotate-90 md:h-40 md:w-40"
                    role="img"
                    aria-label={donutAriaLabel}
                  >
                    <circle
                      cx="70"
                      cy="70"
                      r={DONUT_RADIUS}
                      fill="none"
                      strokeWidth="18"
                      className="text-light-surface-container-high"
                      stroke="currentColor"
                    />
                    {donutSegments.map((segment) => (
                      <circle
                        key={segment.id}
                        cx="70"
                        cy="70"
                        r={DONUT_RADIUS}
                        fill="none"
                        strokeWidth="18"
                        className={
                          CATEGORY_CHART_COLOR[segment.id] ??
                          'text-chart-others'
                        }
                        stroke="currentColor"
                        strokeDasharray={segment.dashArray}
                        strokeDashoffset={segment.dashOffset}
                      />
                    ))}
                  </svg>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Spent
                    </span>
                    <span className="font-headline text-title-md text-light-on-surface tabular-nums md:text-title-lg">
                      {formatInr(totalSpent)}
                    </span>
                  </div>
                </div>

                <ul className="flex min-w-0 flex-col gap-gutter-sm sm:col-span-7">
                  {sortedCategories.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-gutter-sm rounded-lg px-gutter-sm py-gutter-xs hover:bg-light-surface-container-low"
                    >
                      <div className="flex min-w-0 items-center gap-gutter-sm">
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                            CATEGORY_DOT_COLOR[item.id] ?? 'bg-chart-others'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate font-body text-body-md text-light-on-surface">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-gutter-md tabular-nums">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          {item.percentage}%
                        </span>
                        <span className="min-w-[4.5rem] text-right font-label text-label-lg text-light-on-surface">
                          {formatInr(item.total)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        </section>
      </div>

      {/* Recent Expenses List */}
      <section
        aria-labelledby="recent-heading"
        className="flex min-w-0 flex-col gap-gutter-sm md:gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2
            id="recent-heading"
            className="font-headline text-title-lg text-light-on-surface"
          >
            Recent expenses
          </h2>
          <Link
            to="/expenses"
            className="font-label text-label-lg text-light-primary hover:underline"
          >
            View all
          </Link>
        </div>

        {recentExpenses.length === 0 ? (
          <EmptyState
            icon="receipt_long"
            title="No expenses yet"
            description="Add your first expense this month to start tracking."
            actionLabel="Add expense"
            actionTo="/expenses/new"
          />
        ) : (
          <ul className="grid w-full grid-cols-1 gap-gutter-sm md:grid-cols-2 md:gap-gutter-md lg:grid-cols-3">
            {recentExpenses.map((expense) => (
              <li key={expense.id} className="min-w-0">
                <ExpenseListItem
                  expense={expense}
                  categoryName={categoryNameById[expense.categoryId]}
                  subtitle={`${formatExpenseDateLabel(expense.date, now)} · ${
                    categoryNameById[expense.categoryId] ?? ''
                  }`}
                  to={`/expenses/edit/${expense.id}`}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <AddExpenseFab to="/expenses/new" ariaLabel="Add expense" />
    </div>
  )
}
