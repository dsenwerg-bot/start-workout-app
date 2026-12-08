import type { ReactNode } from 'react';
import { BottomNav } from '@/components/BottomNav';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-md overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 size-80 -translate-x-1/2 rounded-full bg-violet/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-28 size-64 rounded-full bg-cyan/10 blur-3xl"
      />
      <main className="relative z-10 px-5 pb-32 pt-[calc(env(safe-area-inset-top,0px)+1.5rem)]">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
