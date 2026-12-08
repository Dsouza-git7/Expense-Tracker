import { useEffect, useState } from 'react'
import EmptyState from '../components/EmptyState'
import ExpenseListItem from '../components/ExpenseListItem'
import LoadingSkeleton from '../components/LoadingSkeleton'
import SummaryCard from '../components/SummaryCard'
import { categories } from '../data/mockData'
import { getExpenses } from '../data/storage'

const CATEGORY_ICON = {
  food: 'restaurant',
  transport: 'directions_car',
  shopping: 'shopping_bag',
  bills: 'receipt_long',
  others: 'category',
}

const BAR_MONTH_COUNT = 24
const MAX_BAR_HEIGHT_PX = 120

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

function formatInr(amount) {
  return `₹${inrFormatter.format(amount)}`
}

function formatCompactAmount(amount) {
  if (amount === 0) return '0'
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`
  return `₹${inrFormatter.format(amount)}`
}

function toMonthKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

function parseMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  return new Date(year, month - 1, 1)
}

function shiftMonthKey(monthKey, delta) {
  const date = parseMonthKey(monthKey)
  date.setMonth(date.getMonth() + delta)
  return toMonthKey(date)
}

function formatMonthLong(monthKey) {
  return new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(parseMonthKey(monthKey))
}

function formatMonthShort(monthKey) {
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
  }).format(parseMonthKey(monthKey))
}

function formatYearShort(monthKey) {
  return `'${monthKey.slice(2, 4)}`
}

export default function Reports() {
  const [currentMonthKey] = useState(() => toMonthKey(new Date()))
  const [expenses, setExpenses] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedMonthKey, setSelectedMonthKey] = useState(() =>
    toMonthKey(new Date()),
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      setExpenses(getExpenses())
      setIsLoading(false)
    }, 220)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingSkeleton variant="reports" />
  }

  const earliestMonthKey = expenses.reduce((earliest, expense) => {
    const key = expense.date.slice(0, 7)
    return key < earliest ? key : earliest
  }, currentMonthKey)

  const isEarliestMonth = selectedMonthKey <= earliestMonthKey
  const isCurrentMonth = selectedMonthKey >= currentMonthKey

  const selectedMonthExpenses = expenses.filter((expense) =>
    expense.date.startsWith(selectedMonthKey),
  )

  const monthTotal = selectedMonthExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  )

  const categoryTotals = categories
    .map((category) => {
      const total = selectedMonthExpenses
        .filter((expense) => expense.categoryId === category.id)
        .reduce((sum, expense) => sum + expense.amount, 0)
      const percentage =
        monthTotal > 0 ? Math.round((total / monthTotal) * 100) : 0

      return {
        ...category,
        total,
        percentage,
      }
    })
    .sort((a, b) => b.total - a.total)

  const topCategory = monthTotal > 0 ? categoryTotals[0] : null

  const lastTwentyFourMonths = Array.from(
    { length: BAR_MONTH_COUNT },
    (_, index) => {
      const offset = index - (BAR_MONTH_COUNT - 1)
      const key = shiftMonthKey(currentMonthKey, offset)
      const total = expenses
        .filter((expense) => expense.date.startsWith(key))
        .reduce((sum, expense) => sum + expense.amount, 0)

      return {
        key,
        shortLabel: formatMonthShort(key),
        yearLabel: formatYearShort(key),
        showYear: index === 0 || key.endsWith('-01'),
        total,
      }
    },
  )

  const maxBarTotal = Math.max(
    ...lastTwentyFourMonths.map((item) => item.total),
    1,
  )
  const firstBar = lastTwentyFourMonths[0]
  const lastBar = lastTwentyFourMonths[lastTwentyFourMonths.length - 1]
  const rangeLabel = `${firstBar.shortLabel} ${firstBar.yearLabel} – ${lastBar.shortLabel} ${lastBar.yearLabel}`
  const barChartAriaLabel = `Bar chart of spending over the last ${BAR_MONTH_COUNT} months: ${lastTwentyFourMonths
    .map((item) => `${item.shortLabel} ${item.yearLabel} ${formatInr(item.total)}`)
    .join(', ')}`

  function handlePrevMonth() {
    if (!isEarliestMonth) {
      setSelectedMonthKey((prev) => shiftMonthKey(prev, -1))
    }
  }

  function handleNextMonth() {
    if (!isCurrentMonth) {
      setSelectedMonthKey((prev) => shiftMonthKey(prev, 1))
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-gutter-lg md:gap-section">
      {/* Page Title & Month Selector */}
      <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-label text-label-sm uppercase tracking-wider text-light-primary">
            Analytics
          </p>
          <h1 className="font-headline text-headline-md text-light-on-surface md:text-headline-lg">
            Reports
          </h1>
        </div>

        <section aria-label="Select month" className="min-w-0">
          <div className="flex w-full items-center justify-between gap-gutter-sm rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest px-gutter-md py-gutter-sm shadow-sm sm:min-w-[260px]">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={isEarliestMonth}
              aria-label="Previous month"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-light-on-surface-variant transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low active:scale-95 disabled:pointer-events-none disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_left
              </span>
            </button>

            <div className="flex min-w-0 items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined shrink-0 text-title-md text-light-primary"
                aria-hidden="true"
              >
                calendar_month
              </span>
              <span className="truncate font-headline text-title-md text-light-on-surface">
                {formatMonthLong(selectedMonthKey)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              disabled={isCurrentMonth}
              aria-label="Next month"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-light-on-surface-variant transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low active:scale-95 disabled:pointer-events-none disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Top Category Highlight Card */}
      <section aria-label="Selected month highlight" className="min-w-0">
        {topCategory ? (
          <SummaryCard
            minHeight={false}
            label="Top category"
            badge={`${topCategory.percentage}% of total`}
            className="gap-gutter-md p-gutter-lg md:p-section"
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex min-w-0 items-center gap-gutter-md">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-light-on-primary/15 text-light-on-primary"
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined text-headline-md">
                    {CATEGORY_ICON[topCategory.id] ?? 'category'}
                  </span>
                </span>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-headline text-headline-md text-light-on-primary">
                    {topCategory.name}
                  </span>
                  <span className="font-body text-label-sm text-light-on-primary/80">
                    Highest spend in {formatMonthLong(selectedMonthKey)}
                  </span>
                </div>
              </div>
              <span className="font-headline text-headline-md text-light-on-primary tabular-nums md:text-headline-lg">
                {formatInr(topCategory.total)}
              </span>
            </div>
          </SummaryCard>
        ) : (
          <EmptyState
            icon="pie_chart"
            title={`No expenses in ${formatMonthLong(selectedMonthKey)}`}
            description="No spending was recorded for this month."
            actionLabel="Add expense"
            actionTo="/expenses/new"
          />
        )}
      </section>

      {/* Last 24 Months Bar Chart */}
      <section aria-labelledby="bar-chart-heading" className="min-w-0">
        <article className="flex w-full min-w-0 flex-col gap-gutter-md overflow-hidden rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest p-gutter-lg shadow-sm md:p-section">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2
              id="bar-chart-heading"
              className="font-headline text-title-lg text-light-on-surface"
            >
              Last 24 months
            </h2>
            <span className="shrink-0 font-label text-label-sm text-light-on-surface-variant">
              {rangeLabel}
            </span>
          </header>

          <div className="no-scrollbar max-w-full overflow-x-auto pb-gutter-xs">
            <div
              role="img"
              aria-label={barChartAriaLabel}
              className="grid min-w-[920px] grid-cols-[repeat(24,minmax(0,1fr))] items-end gap-1.5 pt-gutter-sm"
            >
              {lastTwentyFourMonths.map((item) => {
                const isSelected = item.key === selectedMonthKey
                const barHeight =
                  item.total > 0
                    ? Math.max(
                        10,
                        Math.round((item.total / maxBarTotal) * MAX_BAR_HEIGHT_PX),
                      )
                    : 4

                return (
                  <div
                    key={item.key}
                    className="flex flex-col items-center gap-gutter-xs"
                  >
                    <span
                      className={`font-label text-label-sm tabular-nums ${
                        isSelected
                          ? 'font-semibold text-light-primary'
                          : item.total > 0
                            ? 'text-light-on-surface-variant'
                            : 'text-light-outline'
                      }`}
                    >
                      {formatCompactAmount(item.total)}
                    </span>
                    <div
                      className="flex w-full items-end"
                      style={{ height: `${MAX_BAR_HEIGHT_PX}px` }}
                    >
                      <div
                        className={`w-full rounded-sm transition-all duration-surface-enter ease-surface-enter md:rounded-md ${
                          isSelected
                            ? 'bg-light-primary'
                            : item.total > 0
                              ? 'bg-light-surface-container-high'
                              : 'bg-light-surface-container'
                        }`}
                        style={{ height: `${barHeight}px` }}
                      />
                    </div>
                    <div className="flex flex-col items-center leading-tight">
                      <span
                        className={`font-label text-label-sm ${
                          isSelected
                            ? 'font-semibold text-light-primary'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {item.shortLabel}
                      </span>
                      <span className="min-h-[14px] font-label text-[10px] text-light-outline tabular-nums">
                        {item.showYear ? item.yearLabel : ''}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </article>
      </section>

      {/* Category Breakdown List */}
      <section
        aria-labelledby="breakdown-heading"
        className="flex min-w-0 flex-col gap-gutter-sm md:gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2
            id="breakdown-heading"
            className="font-headline text-title-lg text-light-on-surface"
          >
            Category breakdown
          </h2>
          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
            {formatInr(monthTotal)} total
          </span>
        </div>

        {monthTotal === 0 ? (
          <EmptyState
            icon="receipt_long"
            title="No category breakdown yet"
            description={`Add an expense in ${formatMonthLong(selectedMonthKey)} to see the breakdown.`}
            actionLabel="Add expense"
            actionTo="/expenses/new"
          />
        ) : (
          <ul className="grid w-full grid-cols-1 gap-gutter-sm md:grid-cols-2 md:gap-gutter-md lg:grid-cols-3">
            {categoryTotals.map((item) => (
              <li key={item.id} className="min-w-0">
                <ExpenseListItem
                  expense={{
                    id: item.id,
                    categoryId: item.id,
                    amount: item.total,
                  }}
                  categoryName={item.name}
                  subtitle={`${item.percentage}% of spending`}
                  formattedAmount={formatInr(item.total)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
