'use client';

import { usePathname } from 'next/navigation';
import { RiskDisclaimer } from './RiskDisclaimer';
import { Sidebar } from './Sidebar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = pathname?.startsWith('/login') ?? false;

  if (isAuthRoute) {
    return <main className="w-full">{children}</main>;
  }

  return (
    <>
      <Sidebar />
      <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
      <RiskDisclaimer />
    </>
  );
}
