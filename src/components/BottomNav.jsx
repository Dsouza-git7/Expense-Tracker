import { NavLink } from 'react-router-dom'

/**
 * Shared bottom navigation bar rendered from passed-in navigation items.
 */
export default function BottomNav({
  items = [],
  ariaLabel = 'Primary navigation',
  className = '',
}) {
  return (
    <nav
      aria-label={ariaLabel}
      className={`fixed bottom-0 inset-x-0 z-10 w-full border-t border-light-outline-variant/60 bg-light-surface-container-lowest p-gutter-sm md:hidden ${className}`}
    >
      <ul
        className="grid gap-gutter-xs"
        style={{
          gridTemplateColumns: `repeat(${Math.max(items.length, 1)}, minmax(0, 1fr))`,
        }}
        role="tablist"
      >
        {items.map((item) => (
          <li key={item.to} role="presentation">
            <NavLink
              to={item.to}
              end={item.end}
              role="tab"
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-gutter-xs rounded-md py-gutter-xs font-label text-label-sm transition-colors duration-state-change ease-state-change active:scale-95 ${
                  isActive
                    ? 'bg-light-secondary-container text-light-on-secondary-container font-semibold'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.icon && (
                    <span
                      className={`material-symbols-outlined text-title-lg ${
                        isActive ? 'icon-filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                  )}
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
