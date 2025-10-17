'use client';

import { useEffect, ReactNode, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/User.context';
import Loader from '@/components/ui/Loader';

interface ProtectedRouteProps {
  children: ReactNode;
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  redirectTo = '/auth/login',
}: ProtectedRouteProps) {
  const { isAuthenticated, loading, checkAuth, userProfile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  // Define public routes that don't require authentication
  const publicRoutes = ['/contact'];
  
  // Define allowed routes for unpaid users (when trial has expired)
  const allowedRoutesForUnpaidUsers = ['/profile-settings', '/dashboard', "/contact"];

  // Function to check if user is within trial period
  const isWithinTrialPeriod = (createdAt: string): boolean => {
    const createdDate = new Date(createdAt);
    const currentDate = new Date();
    const trialEndDate = new Date(createdDate.getTime() + (14 * 24 * 60 * 60 * 1000)); // 14 days in milliseconds

    return currentDate <= trialEndDate;
  };

  useEffect(() => {
    const verifyAuth = async () => {
      // Check if current route is public (no authentication required)
      const isPublicRoute = publicRoutes.some(route =>
        pathname === route || pathname.startsWith(route + '/')
      );
      
      if (isPublicRoute) {
        setIsChecking(false);
        return;
      }

      // Skip if still loading initial auth state
      if (loading) {
        return;
      }

      // If already authenticated, check payment status and trial period
      if (isAuthenticated && userProfile) {
        // Check if user has paid
        if (!userProfile.has_paid) {
          // Check if user is within trial period
          const isInTrial = isWithinTrialPeriod(userProfile.created_at);

          if (!isInTrial) {
            // Trial has expired, check if current route is allowed for unpaid users
            const isAllowedRoute = allowedRoutesForUnpaidUsers.some(route =>
              pathname === route || pathname.startsWith(route + '/')
            );

            if (!isAllowedRoute) {
              // Redirect to subscription page if not on allowed route
              router.push('/profile-settings?page=subscription');
              return;
            }
          }
          // If in trial period, allow access to all routes
        }
        setIsChecking(false);
        return;
      }

      // Otherwise, verify auth status
      try {
        const isValid = await checkAuth();
        if (!isValid) {
          router.push(redirectTo);
        } else {
          setIsChecking(false);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        router.push(redirectTo);
      }
    };

    verifyAuth();
  }, [loading, isAuthenticated, checkAuth, router, redirectTo, userProfile, pathname]);

  // Check if current route is public (no authentication required)
  const isPublicRoute = publicRoutes.some(route =>
    pathname === route || pathname.startsWith(route + '/')
  );
console.log(loading, isChecking, isAuthenticated);
  // Show loading while checking authentication
  if (loading || isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader />
      </div>
    );
  }

  // Allow access to public routes without authentication
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // Show loading while redirecting
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader />
      </div>
    );
  }

  return <>{children}</>;
}