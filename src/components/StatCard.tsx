import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string
  description: string
  icon: ReactNode
  accentClass?: string
}

export default function StatCard({ label, value, description, icon, accentClass = 'bg-brand-500 text-white' }: StatCardProps) {
  return (
    <article className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/40">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900 dark:text-white">{value}</p>
        </div>
        <div className={`inline-flex h-14 w-14 items-center justify-center rounded-3xl ${accentClass}`}>
          {icon}
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{description}</p>
    </article>
  )
}
