import { Link } from 'react-router-dom'

/**
 * Empty state card with optional icon, title, description, and action trigger.
 */
export default function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionTo,
  action,
  className = '',
}) {
  const actionButtonClasses =
    'inline-flex items-center justify-center rounded-full bg-light-primary px-gutter-xl py-gutter-md font-title text-title-md text-light-on-primary shadow-md transition-all duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95'

  return (
    <div
      className={`flex flex-col items-center justify-center gap-gutter-md rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest p-section text-center shadow-sm ${className}`}
    >
      {icon && (
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full bg-light-surface-container text-light-on-surface-variant"
          aria-hidden="true"
        >
          <span className="material-symbols-outlined text-headline-md">
            {icon}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-gutter-xs">
        {title && (
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {title}
          </h2>
        )}
        {description && (
          <p className="max-w-xs font-body text-body-md text-light-on-surface-variant">
            {description}
          </p>
        )}
      </div>

      {action ??
        (actionLabel ? (
          actionTo ? (
            <Link to={actionTo} className={actionButtonClasses}>
              {actionLabel}
            </Link>
          ) : onAction ? (
            <button
              type="button"
              onClick={onAction}
              className={actionButtonClasses}
            >
              {actionLabel}
            </button>
          ) : null
        ) : null)}
    </div>
  )
}
