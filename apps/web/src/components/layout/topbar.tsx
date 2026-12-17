import Link from 'next/link';

export function Topbar() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/80 px-4 backdrop-blur sm:px-8">
      <div className="flex items-center gap-2 md:hidden">
        <span className="grid size-7 place-items-center rounded-md bg-brand text-xs font-bold text-brand-foreground">
          W
        </span>
        <span className="text-sm font-semibold">WorkHeart</span>
      </div>

      <nav className="flex items-center gap-4 overflow-x-auto text-sm md:hidden">
        <Link href="/overview" className="whitespace-nowrap text-muted hover:text-foreground">
          Overview
        </Link>
        <Link href="/employees" className="whitespace-nowrap text-muted hover:text-foreground">
          Employees
        </Link>
        <Link href="/leave" className="whitespace-nowrap text-muted hover:text-foreground">
          Leave
        </Link>
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <div className="text-right leading-tight">
          <p className="text-sm font-medium">HR Admin</p>
          <p className="text-xs text-muted">Signed in</p>
        </div>
        <span className="grid size-9 place-items-center rounded-full border border-line bg-background text-xs font-semibold">
          HR
        </span>
      </div>
    </header>
  );
}
