import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import EmptyState from '../components/EmptyState'
import LoadingSkeleton from '../components/LoadingSkeleton'
import { useToast } from '../context/toastContext'
import { categories } from '../data/mockData'
import { addExpense, getExpenses, updateExpense } from '../data/storage'

const CATEGORY_META = {
  food: { icon: 'restaurant', colorClass: 'text-chart-food' },
  transport: { icon: 'directions_car', colorClass: 'text-chart-transport' },
  shopping: { icon: 'shopping_bag', colorClass: 'text-chart-shopping' },
  bills: { icon: 'receipt_long', colorClass: 'text-chart-bills' },
  others: { icon: 'category', colorClass: 'text-chart-others' },
}

function getTodayDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export default function AddExpense() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const isEditMode = Boolean(id)

  const [isLoading, setIsLoading] = useState(isEditMode)
  const [notFound, setNotFound] = useState(false)
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(() => getTodayDateString())
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!id) {
      return
    }

    const timer = setTimeout(() => {
      const match = getExpenses().find((item) => item.id === id) ?? null
      if (match) {
        setAmount(String(match.amount))
        setCategoryId(match.categoryId)
        setDate(match.date)
        setNote(match.note ?? '')
        setNotFound(false)
      } else {
        setNotFound(true)
      }
      setIsLoading(false)
    }, 200)

    return () => clearTimeout(timer)
  }, [id])

  function handleBack() {
    if ((window.history.state?.idx ?? 0) > 0) {
      navigate(-1)
    } else {
      navigate(isEditMode ? '/expenses' : '/')
    }
  }

  function handleAmountKeyDown(event) {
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

  function handleAmountPaste(event) {
    const pasted = (event.clipboardData?.getData('text') ?? '').trim()
    if (!/^\d*\.?\d*$/.test(pasted)) {
      event.preventDefault()
    }
  }

  function handleAmountChange(event) {
    const nextValue = event.target.value
    if (!/^\d*\.?\d*$/.test(nextValue)) {
      return
    }
    setAmount(nextValue)
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: undefined }))
    }
  }

  function handleCategorySelect(selectedId) {
    setCategoryId(selectedId)
    if (errors.categoryId) {
      setErrors((prev) => ({ ...prev, categoryId: undefined }))
    }
  }

  function handleDateChange(event) {
    setDate(event.target.value)
    if (errors.date) {
      setErrors((prev) => ({ ...prev, date: undefined }))
    }
  }

  function handleNoteChange(event) {
    setNote(event.target.value)
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}
    const numericAmount = Number(amount)

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      nextErrors.amount = 'Enter a valid amount above ₹0.'
    }

    if (!categoryId) {
      nextErrors.categoryId = 'Please pick a category.'
    }

    if (!date) {
      nextErrors.date = 'Please select a date.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    const trimmedNote = note.trim()

    if (isEditMode) {
      updateExpense(id, {
        amount: numericAmount,
        categoryId,
        date,
        note: trimmedNote,
      })
    } else {
      addExpense({
        id: generateId(),
        amount: numericAmount,
        categoryId,
        date,
        note: trimmedNote,
        createdAt: new Date().toISOString(),
      })
    }

    showToast('Expense saved')
    navigate(isEditMode ? '/expenses' : '/')
  }

  const pageTitle = isEditMode ? 'Edit expense' : 'Add expense'
  const pageEyebrow = isEditMode ? 'Edit transaction' : 'New transaction'
  const submitLabel = isEditMode ? 'Save changes' : 'Save expense'

  if (isEditMode && !isLoading && notFound) {
    return (
      <div className="flex min-h-dvh w-full flex-col bg-light-surface text-light-on-background">
        <div className="flex flex-1 items-center justify-center p-page-margin">
          <EmptyState
            icon="receipt_long"
            title="Expense not found"
            description="This expense could not be found or may have been deleted."
            actionLabel="Back to expenses"
            actionTo="/expenses"
            className="w-full max-w-md"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh w-full flex-col bg-light-surface text-light-on-background">
      {/* Website Top Header on Desktop */}
      <header className="hidden border-b border-light-outline-variant/60 bg-light-surface-container-lowest/95 backdrop-blur md:block">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-gutter-md px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-gutter-md rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-light-primary text-light-on-primary"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined icon-filled text-title-lg">
                account_balance_wallet
              </span>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface">
              Expense Tracker
            </span>
          </Link>

          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant/60 bg-light-surface-container-lowest px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 items-start justify-center md:px-6 md:py-10">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-dvh w-full min-w-0 flex-col justify-between bg-light-surface pb-gutter-xl md:min-h-0 md:max-w-2xl md:rounded-xl md:border md:border-light-outline-variant/60 md:bg-light-surface-container-lowest md:p-section md:shadow-sm"
        >
          <div>
            {/* Mobile Contextual Header */}
            <div className="md:hidden">
              <AppHeader
                eyebrow="EXPENSE TRACKER"
                title={pageTitle}
                onBack={handleBack}
                backAriaLabel="Back to previous screen"
                className="pb-gutter-md"
              />
            </div>

            {/* Website Form Title */}
            <div className="hidden md:mb-section md:flex md:items-center md:justify-between">
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-light-primary">
                  {pageEyebrow}
                </p>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  {pageTitle}
                </h1>
              </div>
            </div>

            {isLoading ? (
              <LoadingSkeleton variant="form" />
            ) : (
              <main className="flex min-w-0 flex-col gap-gutter-lg px-page-margin md:px-0">
                {/* Large Amount Input Card */}
                <section aria-labelledby="amount-label" className="flex min-w-0 flex-col gap-gutter-xs">
                  <div
                    className={`flex w-full min-w-0 flex-col gap-gutter-sm rounded-xl border bg-light-surface-container-lowest px-gutter-xl py-section shadow-sm transition-colors duration-state-change ease-state-change md:bg-light-surface ${
                      errors.amount
                        ? 'border-light-error'
                        : 'border-light-outline-variant/60 focus-within:border-light-primary'
                    }`}
                  >
                    <label
                      id="amount-label"
                      htmlFor="expense-amount"
                      className="font-label text-label-lg text-light-on-surface-variant"
                    >
                      Amount
                    </label>
                    <div className="flex min-w-0 items-center gap-gutter-md">
                      <span
                        className="shrink-0 font-headline text-display-lg-mobile text-light-primary sm:text-display-lg"
                        aria-hidden="true"
                      >
                        ₹
                      </span>
                      <input
                        id="expense-amount"
                        type="text"
                        inputMode="decimal"
                        value={amount}
                        onKeyDown={handleAmountKeyDown}
                        onPaste={handleAmountPaste}
                        onChange={handleAmountChange}
                        placeholder="0"
                        aria-invalid={Boolean(errors.amount)}
                        aria-describedby={errors.amount ? 'amount-error' : undefined}
                        className="min-w-0 w-full border-0 bg-transparent p-0 font-headline text-display-lg-mobile text-light-on-surface tabular-nums placeholder:text-light-outline focus:outline-none focus:ring-0 sm:text-display-lg"
                      />
                    </div>
                  </div>
                  {errors.amount && (
                    <p
                      id="amount-error"
                      role="alert"
                      className="font-label text-label-sm text-light-error"
                    >
                      {errors.amount}
                    </p>
                  )}
                </section>

                {/* Category Icon Grid */}
                <section aria-labelledby="category-label" className="flex min-w-0 flex-col gap-gutter-sm">
                  <h2
                    id="category-label"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    Category
                  </h2>
                  <div
                    role="radiogroup"
                    aria-labelledby="category-label"
                    className="grid grid-cols-3 gap-gutter-sm sm:grid-cols-5"
                  >
                    {categories.map((category) => {
                      const isSelected = categoryId === category.id
                      const meta = CATEGORY_META[category.id] ?? CATEGORY_META.others

                      return (
                        <button
                          key={category.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleCategorySelect(category.id)}
                          className={`flex min-w-0 flex-col items-center justify-center gap-gutter-xs rounded-lg border p-gutter-md transition-colors duration-state-change ease-state-change active:scale-95 ${
                            isSelected
                              ? 'border-light-primary bg-light-primary text-light-on-primary'
                              : 'border-light-outline-variant/60 bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-headline-md ${
                              isSelected ? 'text-light-on-primary' : meta.colorClass
                            }`}
                            aria-hidden="true"
                          >
                            {meta.icon}
                          </span>
                          <span className="truncate font-label text-label-sm">
                            {category.name}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {errors.categoryId && (
                    <p
                      role="alert"
                      className="font-label text-label-sm text-light-error"
                    >
                      {errors.categoryId}
                    </p>
                  )}
                </section>

                {/* Date Picker & Note Fields */}
                <section
                  className="grid min-w-0 grid-cols-1 gap-gutter-md md:grid-cols-2"
                  aria-label="Expense details"
                >
                  <div className="flex min-w-0 flex-col gap-gutter-xs">
                    <label
                      htmlFor="expense-date"
                      className="font-label text-label-lg text-light-on-surface"
                    >
                      Date
                    </label>
                    <div
                      className={`flex min-w-0 items-center gap-gutter-md rounded-lg border bg-light-surface-container-lowest px-gutter-lg py-gutter-md shadow-sm transition-colors duration-state-change ease-state-change ${
                        errors.date
                          ? 'border-light-error'
                          : 'border-light-outline-variant/60 focus-within:border-light-primary'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined shrink-0 text-title-lg text-light-primary"
                        aria-hidden="true"
                      >
                        calendar_today
                      </span>
                      <input
                        id="expense-date"
                        type="date"
                        value={date}
                        onChange={handleDateChange}
                        aria-invalid={Boolean(errors.date)}
                        aria-describedby={errors.date ? 'date-error' : undefined}
                        className="min-w-0 w-full border-0 bg-transparent p-0 font-body text-body-lg text-light-on-surface tabular-nums focus:outline-none focus:ring-0"
                      />
                    </div>
                    {errors.date && (
                      <p
                        id="date-error"
                        role="alert"
                        className="font-label text-label-sm text-light-error"
                      >
                        {errors.date}
                      </p>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col gap-gutter-xs">
                    <label
                      htmlFor="expense-note"
                      className="font-label text-label-lg text-light-on-surface"
                    >
                      Note{' '}
                      <span className="font-normal text-light-on-surface-variant">
                        (optional)
                      </span>
                    </label>
                    <div className="flex min-w-0 items-center gap-gutter-md rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest px-gutter-lg py-gutter-md shadow-sm transition-colors duration-state-change ease-state-change focus-within:border-light-primary">
                      <span
                        className="material-symbols-outlined shrink-0 text-title-lg text-light-on-surface-variant"
                        aria-hidden="true"
                      >
                        edit_note
                      </span>
                      <input
                        id="expense-note"
                        type="text"
                        value={note}
                        onChange={handleNoteChange}
                        placeholder="What was this for?"
                        className="min-w-0 w-full border-0 bg-transparent p-0 font-body text-body-lg text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-0"
                      />
                    </div>
                  </div>
                </section>
              </main>
            )}
          </div>

          {/* Save Button Footer */}
          {!isLoading && (
            <footer className="flex items-center justify-end gap-gutter-md px-page-margin pt-section md:px-0">
              <button
                type="button"
                onClick={handleBack}
                className="hidden rounded-full border border-light-outline-variant/60 bg-light-surface-container-lowest px-gutter-xl py-gutter-md font-title text-title-md text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low active:scale-95 md:inline-flex"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-gutter-sm rounded-full bg-light-primary px-gutter-xl py-gutter-lg font-title text-title-md text-light-on-primary shadow-md transition-all duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95 md:w-auto md:px-8 md:py-gutter-md"
              >
                <span>{submitLabel}</span>
              </button>
            </footer>
          )}
        </form>
      </div>
    </div>
  )
}
