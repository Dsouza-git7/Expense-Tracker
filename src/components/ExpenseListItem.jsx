import { Link } from 'react-router-dom'

const CATEGORY_VISUALS = {
  food: {
    icon: 'restaurant',
    tileClass: 'bg-light-secondary-container text-light-on-secondary-container',
  },
  transport: {
    icon: 'directions_car',
    tileClass: 'bg-light-surface-container text-chart-transport',
  },
  shopping: {
    icon: 'shopping_bag',
    tileClass: 'bg-light-surface-container text-chart-shopping',
  },
  bills: {
    icon: 'receipt_long',
    tileClass: 'bg-light-surface-container text-chart-bills',
  },
  others: {
    icon: 'category',
    tileClass: 'bg-light-surface-container text-chart-others',
  },
}

const DEFAULT_VISUAL = CATEGORY_VISUALS.others

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

/**
 * Two-line expense list row driven by an Expense object and display props.
 */
export default function ExpenseListItem({
  expense,
  categoryName,
  subtitle,
  formattedAmount,
  icon,
  to,
  onClick,
  onDelete,
  deleteAriaLabel,
  className = '',
}) {
  const visual = CATEGORY_VISUALS[expense?.categoryId] ?? DEFAULT_VISUAL
  const displayIcon = icon ?? visual.icon
  const displayTitle = expense?.note?.trim() || categoryName || ''
  const displayAmount =
    formattedAmount ??
    (typeof expense?.amount === 'number'
      ? `₹${inrFormatter.format(expense.amount)}`
      : '')

  const isInteractive = Boolean(to || onClick)
  const cardClasses = `flex w-full items-center justify-between gap-gutter-sm rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest p-gutter-md text-left shadow-sm transition-colors duration-state-change ease-state-change ${
    isInteractive ? 'hover:bg-light-surface-container-low' : ''
  } ${className}`

  const mainContent = (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-gutter-md">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${visual.tileClass}`}
          aria-hidden="true"
        >
          <span className="material-symbols-outlined">{displayIcon}</span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-title text-title-md text-light-on-surface">
            {displayTitle}
          </p>
          {subtitle && (
            <p className="truncate font-label text-label-sm text-light-on-surface-variant">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <span className="shrink-0 font-headline text-title-md text-light-on-surface tabular-nums">
        {displayAmount}
      </span>
    </>
  )

  if (onDelete) {
    const bodyClasses =
      'flex min-w-0 flex-1 items-center justify-between gap-gutter-md rounded-md text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary'

    return (
      <div className={cardClasses}>
        {to ? (
          <Link to={to} className={bodyClasses}>
            {mainContent}
          </Link>
        ) : onClick ? (
          <button type="button" onClick={onClick} className={bodyClasses}>
            {mainContent}
          </button>
        ) : (
          <div className={bodyClasses}>{mainContent}</div>
        )}

        <button
          type="button"
          onClick={() => onDelete(expense)}
          aria-label={deleteAriaLabel || `Delete ${displayTitle}`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-light-on-surface-variant transition-colors duration-state-change ease-state-change hover:bg-light-error-container hover:text-light-error active:scale-95"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            delete
          </span>
        </button>
      </div>
    )
  }

  if (to) {
    return (
      <Link to={to} className={`${cardClasses} active:scale-[0.99]`}>
        {mainContent}
      </Link>
    )
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${cardClasses} active:scale-[0.99]`}
      >
        {mainContent}
      </button>
    )
  }

  return <div className={cardClasses}>{mainContent}</div>
}
