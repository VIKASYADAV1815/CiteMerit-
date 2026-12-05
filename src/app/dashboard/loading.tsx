/* Shown the instant you click a sidebar link, while the new page's data is still loading. Without
   this, a dashboard click can sit there doing nothing for a second or more (each page re-reads
   the database), which reads as broken. This fixes that even though the data itself is no faster. */
export default function DashboardLoading() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[94px] animate-pulse rounded-[20px] bg-[#e4e5e9]/70 dark:bg-[#0B0B0B]/70" />
        ))}
      </div>
      <div className="h-[220px] animate-pulse rounded-[20px] bg-[#e4e5e9]/70 dark:bg-[#0B0B0B]/70" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-[180px] animate-pulse rounded-[20px] bg-[#e4e5e9]/70 dark:bg-[#0B0B0B]/70" />
        <div className="h-[180px] animate-pulse rounded-[20px] bg-[#e4e5e9]/70 dark:bg-[#0B0B0B]/70" />
      </div>
    </div>
  );
}
