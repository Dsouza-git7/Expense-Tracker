/**
 * Filled primary summary card used for budget and highlight metrics.
 */
export default function SummaryCard({
  label,
  badge,
  badgeClassName = 'bg-light-secondary-container text-light-on-secondary-container',
  value,
  subtitle,
  progress,
  progressMax = 100,
  progressAriaLabel,
  progressBarClassName = 'bg-light-secondary-container',
  footerLeft,
  footerRight,
  minHeight = true,
  children,
  className = '',
}) {
  const hasProgress = typeof progress === 'number' && progressMax > 0
  const rawPercent = hasProgress ? (progress / progressMax) * 100 : 0
  const clampedPercent = hasProgress
    ? Math.min(100, Math.max(0, rawPercent))
    : 0

  return (
    <section
      className={`flex flex-col justify-between gap-gutter-lg rounded-xl bg-light-primary p-gutter-xl text-light-on-primary shadow-md ${
        minHeight ? 'min-h-[288px]' : ''
      } ${className}`}
    >
      {(label || badge) && (
        <div className="flex items-center justify-between gap-gutter-sm">
          {label && (
            <span className="font-label text-label-lg text-light-on-primary/90">
              {label}
            </span>
          )}
          {badge && (
            <span
              className={`rounded-full px-gutter-md py-gutter-xs font-label text-label-sm tabular-nums ${badgeClassName}`}
            >
              {badge}
            </span>
          )}
        </div>
      )}

      {(value !== undefined && value !== null) || subtitle || children ? (
        <div className="flex flex-col gap-gutter-xs">
          {value !== undefined && value !== null && (
            <p className="font-headline text-display-lg-mobile tabular-nums sm:text-display-lg">
              {value}
            </p>
          )}
          {subtitle && (
            <div className="font-body text-body-lg text-light-on-primary/80">
              {subtitle}
            </div>
          )}
          {children}
        </div>
      ) : null}

      {(hasProgress || footerLeft || footerRight) && (
        <div className="flex flex-col gap-gutter-sm">
          {hasProgress && (
            <div
              role="progressbar"
              aria-valuenow={Math.min(progress, progressMax)}
              aria-valuemin={0}
              aria-valuemax={progressMax}
              aria-valuetext={`${Math.round(rawPercent)}% used`}
              aria-label={progressAriaLabel || label}
              className="h-3 w-full overflow-hidden rounded-full bg-light-on-primary/20"
            >
              <div
                className={`h-full rounded-full transition-all duration-surface-enter ease-surface-enter ${progressBarClassName}`}
                style={{ width: `${clampedPercent}%` }}
              />
            </div>
          )}

          {(footerLeft || footerRight) && (
            <div className="flex items-center justify-between gap-gutter-sm font-label text-label-sm text-light-on-primary/90 tabular-nums">
              <span>{footerLeft}</span>
              <span>{footerRight}</span>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
