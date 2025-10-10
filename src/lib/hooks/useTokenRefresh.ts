import { useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/context/User.context';

/**
 * Hook to automatically refresh tokens before they expire
 */
export function useTokenRefresh() {
  const { refreshSession, isAuthenticated } = useAuth();

  const checkAndRefreshToken = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      // Check if we're on client side
      if (typeof window === 'undefined') return;

      const accessToken = localStorage.getItem('access_token');
      if (!accessToken) return;

      // Decode token to check expiration (without verification for client-side check)
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        const timeUntilExpiry = payload.exp - currentTime;

        // If token expires in less than 1 hour (3600 seconds), refresh it
        if (timeUntilExpiry < 3600 && timeUntilExpiry > 0) {
          console.log('Token expires soon, refreshing...');
          await refreshSession();
        }
      } catch (error) {
        console.error('Error checking token expiry:', error);
        // If we can't decode the token, it's likely invalid
        await refreshSession();
      }
    } catch (error) {
      console.error('Error in token refresh check:', error);
    }
  }, [isAuthenticated, refreshSession]);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Check token on mount
    checkAndRefreshToken();

    // Set up interval to check token every 30 minutes
    const interval = setInterval(checkAndRefreshToken, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [checkAndRefreshToken, isAuthenticated]);

  return { checkAndRefreshToken };
}
