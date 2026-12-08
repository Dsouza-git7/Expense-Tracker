import { Link } from 'react-router-dom'

/**
 * Shared top application header with optional back button, eyebrow, brand tile, and avatar slot.
 */
export default function AppHeader({
  title,
  eyebrow,
  brandIcon,
  hideBrandOnDesktop = false,
  backTo,
  onBack,
  backAriaLabel = 'Go back',
  avatarLabel,
  avatarAriaLabel,
  onAvatarClick,
  rightAction,
  className = '',
}) {
  const backButtonClasses =
    'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-light-outline-variant/60 bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low active:scale-95'

  return (
    <header
      className={`sticky top-0 z-10 flex items-center justify-between gap-gutter-md bg-light-surface/95 px-page-margin pt-gutter-lg pb-gutter-sm backdrop-blur md:px-8 md:pt-8 md:pb-gutter-md ${className}`}
    >
      <div className="flex min-w-0 items-center gap-gutter-md">
        {backTo ? (
          <Link to={backTo} aria-label={backAriaLabel} className={backButtonClasses}>
            <span
              className="material-symbols-outlined text-title-lg"
              aria-hidden="true"
            >
              arrow_back
            </span>
          </Link>
        ) : onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={backAriaLabel}
            className={backButtonClasses}
          >
            <span
              className="material-symbols-outlined text-title-lg"
              aria-hidden="true"
            >
              arrow_back
            </span>
          </button>
        ) : brandIcon ? (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-light-primary text-light-on-primary ${
              hideBrandOnDesktop ? 'md:hidden' : ''
            }`}
            aria-hidden="true"
          >
            <span className="material-symbols-outlined icon-filled text-headline-md">
              {brandIcon}
            </span>
          </div>
        ) : null}

        <div className="min-w-0">
          {eyebrow && (
            <p className="truncate font-label text-label-sm uppercase tracking-wider text-light-primary">
              {eyebrow}
            </p>
          )}
          {title && (
            <h1 className="truncate font-headline text-headline-md text-light-on-surface">
              {title}
            </h1>
          )}
        </div>
      </div>

      {rightAction ??
        (avatarLabel ? (
          onAvatarClick ? (
            <button
              type="button"
              onClick={onAvatarClick}
              aria-label={avatarAriaLabel || avatarLabel}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-light-outline-variant/70 bg-light-surface-container-lowest font-label text-label-lg text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low active:scale-95"
            >
              {avatarLabel}
            </button>
          ) : (
            <div
              aria-label={avatarAriaLabel}
              aria-hidden={!avatarAriaLabel}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-light-outline-variant/70 bg-light-surface-container-lowest font-label text-label-lg text-light-on-surface"
            >
              {avatarLabel}
            </div>
          )
        ) : null)}
    </header>
  )
}
