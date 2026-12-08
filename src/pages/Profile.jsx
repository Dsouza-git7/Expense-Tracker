import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import { useToast } from '../context/toastContext'
import { resetExpenses } from '../data/storage'

export default function Profile() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [restoredCount, setRestoredCount] = useState(null)

  function handleRestoreData() {
    const restored = resetExpenses()
    setRestoredCount(restored.length)
    showToast('Demo data restored')
  }

  return (
    <div className="flex flex-col gap-gutter-lg md:gap-section">
      <div>
        <p className="font-label text-label-sm uppercase tracking-wider text-light-primary">
          Account
        </p>
        <h1 className="font-headline text-headline-md text-light-on-surface md:text-headline-lg">
          Profile
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
        <EmptyState
          icon="person"
          title="Profile coming soon"
          description="Account settings and monthly budget preferences will be available here in a future update."
        />

        <div className="flex flex-col justify-between gap-gutter-md rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest p-section shadow-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Demo data
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Restore all 56 sample expenses across the last 24 months (Jan 2025 – Dec 2026) in localStorage.
            </p>
          </div>

          {restoredCount !== null && (
            <div
              role="status"
              className="flex items-center justify-between gap-gutter-sm rounded-lg bg-light-secondary-container px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-secondary-container"
            >
              <span>Restored {restoredCount} expenses.</span>
              <button
                type="button"
                onClick={() => navigate('/reports')}
                className="underline hover:opacity-80"
              >
                View reports
              </button>
            </div>
          )}

          <div>
            <button
              type="button"
              onClick={handleRestoreData}
              className="inline-flex items-center gap-gutter-sm rounded-full bg-light-primary px-gutter-xl py-gutter-md font-title text-title-md text-light-on-primary shadow-sm transition-all duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                restart_alt
              </span>
              <span>Restore demo data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
