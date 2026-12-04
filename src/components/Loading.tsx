type LoadingProps = { className?: string };

const pulse = "animate-pulse rounded bg-slate-200";

export function LoadingSpinner({ className = "" }: LoadingProps) {
  return (
    <div className={`flex min-h-[40vh] items-center justify-center ${className}`} role="status" aria-label="Memuat">
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
    </div>
  );
}

export function LoadingTable({ className = "" }: LoadingProps) {
  return <section className={`space-y-4 ${className}`} aria-label="Memuat data">
    <div className="flex gap-3"><div className={`${pulse} h-10 flex-1`} /><div className={`${pulse} h-10 w-28`} /></div>
    <div className="grid grid-cols-4 gap-4 rounded-lg bg-slate-100 p-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className={`${pulse} h-4`} />)}</div>
    {Array.from({ length: 5 }, (_, i) => <div key={i} className="grid grid-cols-4 gap-4 border-b p-4">{Array.from({ length: 4 }, (_, j) => <div key={j} className={`${pulse} h-4`} />)}</div>)}
  </section>;
}

export function LoadingForm({ className = "" }: LoadingProps) {
  return <div className={`grid gap-6 lg:grid-cols-[1fr_280px] ${className}`} aria-label="Memuat form">
    <div className="space-y-5 rounded-xl border p-6">{Array.from({ length: 4 }, (_, i) => <div key={i} className="space-y-2"><div className={`${pulse} h-4 w-28`} /><div className={`${pulse} h-11 w-full`} /></div>)}<div className={`${pulse} h-11 w-32`} /></div>
    <aside className="space-y-3 rounded-xl border p-6"><div className={`${pulse} h-5 w-32`} />{Array.from({ length: 3 }, (_, i) => <div key={i} className={`${pulse} h-4 w-full`} />)}</aside>
  </div>;
}

export function LoadingCards({ className = "" }: LoadingProps) {
  return <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`} aria-label="Memuat kartu">
    {Array.from({ length: 3 }, (_, i) => <article key={i} className="animate-pulse overflow-hidden rounded-xl border p-4"><div className={`${pulse} h-40 w-full`} /><div className={`${pulse} mt-4 h-5 w-3/4`} /><div className={`${pulse} mt-3 h-4 w-full`} /><div className={`${pulse} mt-2 h-4 w-2/3`} /></article>)}
  </div>;
}
