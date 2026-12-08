import { Link, NavLink, Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'

const shellNavItems = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/expenses', label: 'Expenses', icon: 'receipt_long' },
  { to: '/reports', label: 'Reports', icon: 'pie_chart' },
  { to: '/profile', label: 'Profile', icon: 'person' },
]

export default function Layout() {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-light-surface text-light-on-background">
      {/* Website Top Navigation Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-light-outline-variant/60 bg-light-surface-container-lowest/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-gutter-md px-page-margin sm:px-6 lg:px-8">
          {/* Brand Logo */}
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
            <div className="flex flex-col">
              <span className="font-headline text-title-lg leading-tight text-light-on-surface">
                Expense Tracker
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden md:block">
            <ul className="flex items-center gap-gutter-xs" role="tablist">
              {shellNavItems.map((item) => (
                <li key={item.to} role="presentation">
                  <NavLink
                    to={item.to}
                    end={item.end}
                    role="tab"
                    className={({ isActive }) =>
                      `inline-flex items-center gap-gutter-sm rounded-full px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change active:scale-95 ${
                        isActive
                          ? 'bg-light-secondary-container text-light-on-secondary-container font-semibold'
                          : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`material-symbols-outlined text-title-md ${
                            isActive ? 'icon-filled' : ''
                          }`}
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right Website Actions */}
          <div className="flex items-center gap-gutter-md">
            <Link
              to="/expenses/new"
              className="hidden items-center gap-gutter-xs rounded-full bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary shadow-sm transition-all duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95 sm:inline-flex"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Add expense</span>
            </Link>

            <Link
              to="/profile"
              aria-label="Namritha profile"
              className="flex items-center gap-gutter-sm rounded-full border border-light-outline-variant/70 bg-light-surface-container-lowest p-1 pr-1 transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low lg:pr-gutter-md"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-light-secondary-container font-label text-label-lg text-light-on-secondary-container">
                N
              </span>
              <span className="hidden font-label text-label-lg text-light-on-surface lg:inline">
                Namritha
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Website Container */}
      <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-page-margin py-gutter-lg pb-28 sm:px-6 md:py-8 md:pb-12 lg:px-8">
        <Outlet />
      </main>

      {/* Mobile-only Bottom Navigation */}
      <BottomNav items={shellNavItems} />
    </div>
  )
}
