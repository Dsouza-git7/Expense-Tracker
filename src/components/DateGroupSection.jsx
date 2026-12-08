/**
 * Section wrapper for a date group header and its list of expense items.
 */
export default function DateGroupSection({
  label,
  subtotal,
  children,
  listClassName = 'flex flex-col gap-gutter-sm',
  className = '',
}) {
  return (
    <section className={`flex flex-col gap-gutter-sm ${className}`}>
      <div className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-headline text-title-md text-light-on-surface-variant">
          {label}
        </h2>
        {subtotal !== undefined && subtotal !== null && (
          <span className="font-headline text-title-md text-light-on-surface-variant tabular-nums">
            {subtotal}
          </span>
        )}
      </div>

      <div className={listClassName}>{children}</div>
    </section>
  )
}
