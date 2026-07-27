import { contributionData, profile } from '@/lib/data'
import { cn } from '@/lib/utils'

const levelClass = [
  'bg-card',
  'bg-primary/25',
  'bg-primary/50',
  'bg-primary/75',
  'bg-primary',
]

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function ContributionHeatmap() {
  return (
    <section className="rounded-3xl border border-border bg-card/50 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Contributions</h2>
        <span className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{profile.github.contributions}</span> in
          the last year
        </span>
      </div>

      <div className="mt-5 overflow-x-auto pb-1">
        <div className="min-w-max">
          <div className="mb-1.5 flex gap-[3px] pl-1 text-[10px] text-muted-foreground">
            {months.map((m) => (
              <span key={m} className="w-[calc((3px+11px)*4.4)]">
                {m}
              </span>
            ))}
          </div>
          <div className="flex gap-[3px]">
            {contributionData.map((week, w) => (
              <div key={w} className="flex flex-col gap-[3px]">
                {week.map((level, d) => (
                  <span
                    key={d}
                    className={cn('size-[11px] rounded-[3px]', levelClass[level])}
                    title={`${level} contributions`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
        <span>Less</span>
        {levelClass.map((c, i) => (
          <span key={i} className={cn('size-[11px] rounded-[3px]', c)} />
        ))}
        <span>More</span>
      </div>
    </section>
  )
}
