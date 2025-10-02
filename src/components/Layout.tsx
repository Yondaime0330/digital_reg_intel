'use client';

import { Suspense } from 'react'
import Sidebar from 'components/common/Sidebar';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function Layout({
    children,
}: Readonly<{ children: React.ReactNode; }>) {
    return (
        <ProtectedRoute>
            <Suspense>
                <main className="w-full min-h-screen bg-third">
                    <Sidebar />
                    <div className="lg:ml-[264px] transition-all duration-300">
                        {children}
                    </div>
                </main>
            </Suspense>
        </ProtectedRoute>
    )
}