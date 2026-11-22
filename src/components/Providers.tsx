'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { ReliefProvider } from '@/store/reliefStore';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export interface ProvidersProps {
  children: React.ReactNode;
}

function ProvidersContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard =
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/incidents') ||
    pathname?.startsWith('/requests') ||
    pathname?.startsWith('/resources') ||
    pathname?.startsWith('/allocations');

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-red-600 selection:text-white">
      {!isDashboard && <Navbar />}
      <main className="flex-1 flex flex-col">{children}</main>
      {!isDashboard && <Footer />}
    </div>
  );
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ReliefProvider>
      <Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-100" />}>
        <ProvidersContent>{children}</ProvidersContent>
      </Suspense>
    </ReliefProvider>
  );
}
