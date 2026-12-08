/**
 * Pulse loading skeletons matching each page's layout while reading localStorage.
 */
export default function LoadingSkeleton({ variant = 'dashboard' }) {
  if (variant === 'list') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading expenses"
        className="flex animate-pulse flex-col gap-gutter-lg md:gap-section"
      >
        <div className="flex flex-col gap-gutter-xs sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-gutter-xs">
            <div className="h-3 w-20 rounded-full bg-light-surface-container-high" />
            <div className="h-7 w-36 rounded-md bg-light-surface-container-high" />
          </div>
          <div className="h-4 w-32 rounded-full bg-light-surface-container-high" />
        </div>

        <div className="flex flex-col gap-gutter-md lg:flex-row lg:items-center lg:justify-between">
          <div className="h-12 w-full rounded-xl bg-light-surface-container-lowest lg:max-w-sm" />
          <div className="flex flex-wrap gap-gutter-sm">
            {Array.from({ length: 6 }, (_, idx) => (
              <div
                key={idx}
                className="h-9 w-20 rounded-full bg-light-surface-container-high"
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <div className="flex justify-between">
            <div className="h-5 w-20 rounded-md bg-light-surface-container-high" />
            <div className="h-5 w-16 rounded-md bg-light-surface-container-high" />
          </div>
          <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-2 md:gap-gutter-md lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, idx) => (
              <div
                key={idx}
                className="h-16 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest p-gutter-md"
              />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'reports') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading reports"
        className="flex animate-pulse flex-col gap-gutter-lg md:gap-section"
      >
        <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-gutter-xs">
            <div className="h-3 w-20 rounded-full bg-light-surface-container-high" />
            <div className="h-7 w-28 rounded-md bg-light-surface-container-high" />
          </div>
          <div className="h-12 w-full rounded-xl bg-light-surface-container-lowest sm:w-64" />
        </div>

        <div className="h-28 w-full rounded-xl bg-light-surface-container-high" />
        <div className="h-52 w-full rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest" />

        <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-2 md:gap-gutter-md lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, idx) => (
            <div
              key={idx}
              className="h-16 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest"
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'form') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading expense"
        className="flex animate-pulse flex-col gap-gutter-lg px-page-margin md:px-0"
      >
        <div className="h-28 w-full rounded-xl bg-light-surface-container-high" />
        <div className="grid grid-cols-3 gap-gutter-sm sm:grid-cols-5">
          {Array.from({ length: 5 }, (_, idx) => (
            <div
              key={idx}
              className="h-20 rounded-lg bg-light-surface-container-high"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
          <div className="h-14 rounded-lg bg-light-surface-container-high" />
          <div className="h-14 rounded-lg bg-light-surface-container-high" />
        </div>
      </div>
    )
  }

  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard"
      className="flex animate-pulse flex-col gap-gutter-lg md:gap-section"
    >
      <div className="flex flex-col gap-gutter-xs sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-gutter-xs">
          <div className="h-3 w-20 rounded-full bg-light-surface-container-high" />
          <div className="h-7 w-56 rounded-md bg-light-surface-container-high" />
        </div>
        <div className="h-4 w-32 rounded-full bg-light-surface-container-high" />
      </div>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12 lg:gap-section">
        <div className="h-72 rounded-xl bg-light-surface-container-high lg:col-span-5" />
        <div className="h-72 rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest lg:col-span-7" />
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <div className="h-6 w-36 rounded-md bg-light-surface-container-high" />
        <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-2 md:gap-gutter-md lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, idx) => (
            <div
              key={idx}
              className="h-16 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
