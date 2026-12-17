'use client';

import { useEffect, useState } from 'react';
import { SearchIcon } from '@/components/ui/icons';

export function HeaderSearch() {
 const [value, setValue] = useState('');
 const [toast, setToast] = useState<string | null>(null);

 useEffect(() => {
  if (!toast) return;
  const timer = setTimeout(() => setToast(null), 2500);
  return () => clearTimeout(timer);
 }, [toast]);

 return (
  <>
   <div className="relative">
    <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
    <input
     type="search"
     aria-label="Search"
     placeholder="Search"
     value={value}
     onChange={(event) => setValue(event.target.value)}
     onKeyDown={(event) => {
      if (event.key === 'Enter' && value.trim()) {
       setToast(`Search for “${value.trim()}” lands with the API.`);
      }
     }}
     className="h-12 w-[320px] rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
    />
   </div>
   {toast ? (
    <span
     role="status"
     aria-live="polite"
     className="pointer-events-none fixed right-8 top-24 z-50 max-w-[320px] animate-fade-up rounded-xl bg-ink px-4 py-2.5 text-[13px] font-medium text-white shadow-lg"
    >
     {toast}
    </span>
   ) : null}
  </>
 );
}
