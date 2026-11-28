'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export interface ConditionalLayoutProps {
  children: React.ReactNode;
}

function ConditionalLayoutContent({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();

  // Hide global Navbar and Footer on any dashboard route (/dashboard and any nested sub-routes /dashboard/*)
  // as well as operational command routes
  const isDashboardRoute = Boolean(
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/incidents') ||
    pathname?.startsWith('/requests') ||
    pathname?.startsWith('/resources') ||
    pathname?.startsWith('/allocations')
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-red-600 selection:text-white">
      {!isDashboardRoute && <Navbar />}
      <main className="flex-1 flex flex-col">{children}</main>
      {!isDashboardRoute && <Footer />}
    </div>
  );
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-100" />}>
      <ConditionalLayoutContent>{children}</ConditionalLayoutContent>
    </Suspense>
  );
}
