'use client';
import { useRole } from '@/lib/hooks/useRole';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface RoleGuardProps {
  children: React.ReactNode;
  requiredRole: 'admin' | 'user';
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export default function RoleGuard({ 
  children, 
  requiredRole, 
  fallback = <div>Access denied. You do not have permission to view this page.</div>,
  redirectTo = '/dashboard'
}: RoleGuardProps) {
  const { user, loading, hasRole } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && !hasRole(requiredRole)) {
      if (redirectTo) {
        router.push(redirectTo);
      }
    }
  }, [user, loading, hasRole, requiredRole, redirectTo, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
          <p className="text-gray-600 mb-4">Please log in to access this page.</p>
          <button
            onClick={() => router.push('/auth/login')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!hasRole(requiredRole)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
