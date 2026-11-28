'use client';

import React from 'react';
import { ReliefProvider } from '@/store/reliefStore';
import { AuthProvider } from '@/context/AuthContext';

export interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      <ReliefProvider>{children}</ReliefProvider>
    </AuthProvider>
  );
}
