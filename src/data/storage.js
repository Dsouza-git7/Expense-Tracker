import { mockExpenses } from './mockData'

const STORAGE_KEY = 'expense-tracker-data'
const SEED_VERSION_KEY = 'expense-tracker-seed-version'
const BUDGET_STORAGE_KEY = 'expense-tracker-budget'
const CURRENT_SEED_VERSION = '24m-v2'
const DEFAULT_MONTHLY_BUDGET = 20000

function writeExpenses(expenses) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
}

function seedExpenses() {
  const initial = mockExpenses.map((expense) => ({ ...expense }))
  writeExpenses(initial)
  localStorage.setItem(SEED_VERSION_KEY, CURRENT_SEED_VERSION)
  return initial
}

function mergeSeedOnce(existing) {
  if (localStorage.getItem(SEED_VERSION_KEY) === CURRENT_SEED_VERSION) {
    return existing
  }

  const existingIds = new Set(existing.map((item) => item.id))
  const missingSeedItems = mockExpenses
    .filter((item) => !existingIds.has(item.id))
    .map((item) => ({ ...item }))

  const merged =
    missingSeedItems.length > 0 ? [...existing, ...missingSeedItems] : existing

  if (missingSeedItems.length > 0) {
    writeExpenses(merged)
  }
  localStorage.setItem(SEED_VERSION_KEY, CURRENT_SEED_VERSION)
  return merged
}

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Reads all expenses from localStorage, seeding with mockExpenses on first load.
 * @returns {Array<{ id: string, amount: number, categoryId: string, date: string, note: string, createdAt: string }>}
 */
export function getExpenses() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null || raw === '') {
    return seedExpenses()
  }

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return seedExpenses()
    }
    return mergeSeedOnce(parsed)
  } catch {
    return seedExpenses()
  }
}

/**
 * Restores localStorage to the full 24-month mock dataset.
 */
export function resetExpenses() {
  return seedExpenses()
}

/**
 * Adds a new expense to localStorage and returns the created record.
 */
export function addExpense(expense) {
  const expenses = getExpenses()
  const newExpense = {
    id: expense.id ?? generateId(),
    amount: Number(expense.amount),
    categoryId: expense.categoryId,
    date: expense.date,
    note: expense.note ?? '',
    createdAt: expense.createdAt ?? new Date().toISOString(),
  }

  const nextExpenses = [newExpense, ...expenses]
  writeExpenses(nextExpenses)
  return newExpense
}

/**
 * Updates an existing expense by id with partial changes and returns it (or null if not found).
 */
export function updateExpense(id, changes) {
  const expenses = getExpenses()
  const index = expenses.findIndex((expense) => expense.id === id)
  if (index === -1) {
    return null
  }

  const current = expenses[index]
  const updated = {
    ...current,
    ...changes,
    id: current.id,
    ...(changes.amount !== undefined ? { amount: Number(changes.amount) } : {}),
  }

  const nextExpenses = [
    ...expenses.slice(0, index),
    updated,
    ...expenses.slice(index + 1),
  ]
  writeExpenses(nextExpenses)
  return updated
}

/**
 * Deletes an expense by id from localStorage. Returns true if an expense was removed.
 */
export function deleteExpense(id) {
  const expenses = getExpenses()
  const nextExpenses = expenses.filter((expense) => expense.id !== id)
  if (nextExpenses.length === expenses.length) {
    return false
  }

  writeExpenses(nextExpenses)
  return true
}

/**
 * Reads the monthly budget in rupees from localStorage, defaulting to 20000.
 */
export function getMonthlyBudget() {
  try {
    const raw = localStorage.getItem(BUDGET_STORAGE_KEY)
    if (raw === null || raw === '') {
      return DEFAULT_MONTHLY_BUDGET
    }
    const parsed = Number(raw)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return DEFAULT_MONTHLY_BUDGET
    }
    return parsed
  } catch {
    return DEFAULT_MONTHLY_BUDGET
  }
}

/**
 * Saves a valid monthly budget (> 0) to localStorage and returns it.
 */
export function setMonthlyBudget(amount) {
  const numeric = Number(amount)
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return null
  }

  try {
    localStorage.setItem(BUDGET_STORAGE_KEY, String(numeric))
  } catch {
    // Ignore storage write errors so UI state still updates for current session
  }
  return numeric
}
