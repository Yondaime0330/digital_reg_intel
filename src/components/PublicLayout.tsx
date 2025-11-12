'use client';

import { Suspense } from 'react';
import Sidebar from 'components/common/Sidebar';

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense>
      <main className="w-full min-h-screen bg-third">
        <Sidebar />
        <div className="lg:ml-[264px] transition-all duration-300">
          {children}
        </div>
      </main>
    </Suspense>
  );
}

