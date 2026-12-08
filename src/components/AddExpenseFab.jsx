import { Link } from 'react-router-dom'

/**
 * Floating action button for adding a new expense.
 */
export default function AddExpenseFab({
  to,
  onClick,
  ariaLabel,
  icon = 'add',
  className = '',
}) {
  const baseClasses = `fixed bottom-20 right-gutter-xl sm:hidden z-20 flex h-14 w-14 items-center justify-center rounded-full bg-light-primary text-light-on-primary shadow-lg transition-all duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95 ${className}`

  if (to) {
    return (
      <Link to={to} aria-label={ariaLabel} className={baseClasses}>
        <span
          className="material-symbols-outlined text-headline-md"
          aria-hidden="true"
        >
          {icon}
        </span>
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={baseClasses}
    >
      <span
        className="material-symbols-outlined text-headline-md"
        aria-hidden="true"
      >
        {icon}
      </span>
    </button>
  )
}
