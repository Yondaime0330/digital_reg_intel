'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { Session, User } from '@supabase/supabase-js';

interface UserProfile {
  id: string;
  email: string;
  username: string;
  has_paid: boolean;
  twofa_enabled: boolean;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!user && !!session;

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Get initial session
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Error getting session:', error);
          await clearAuthState();
          return;
        }

        if (initialSession) {
          setSession(initialSession);
          setUser(initialSession.user);
          await fetchUserProfile(initialSession.user.id);
        } else {
          await clearAuthState();
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        await clearAuthState();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session);
        console.log('Current user state:', user);
        console.log('Current session state:', session);

        if (event === 'SIGNED_IN' && session) {
          console.log('Setting user and session from auth state change');
          setSession(session);
          setUser(session.user);
          // await fetchUserProfile(session.user.id);
        } else if (event === 'SIGNED_OUT' || !session) {
          console.log('Clearing auth state');
          await clearAuthState();
        } else if (event === 'TOKEN_REFRESHED' && session) {
          console.log('Token refreshed');
          setSession(session);
          setUser(session.user);
        }

        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    console.log("fetchUserProfile called with userId:", userId);
    try {
      const { data: profileData, error: profileFetchError } = await supabase
        .from('profiles')
        .select('id, username, email, has_paid, twofa_enabled, created_at')
        .eq('id', userId)
        .single();

      console.log("Profile query result:", { profileData, profileFetchError });

      if (profileFetchError) {
        console.error('Error fetching user profile:', profileFetchError);
        // If profile doesn't exist, create a basic one
        if (profileFetchError.code === 'PGRST116') {
          console.log('Profile not found, creating basic profile...');
          // You might want to create a profile here or handle this case
          return;
        }
        return;
      }

      if (profileData) {
        console.log("Setting user profile:", profileData);
        setUserProfile(profileData);
      } else {
        console.log("No profile data returned");
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const clearAuthState = async () => {
    setUser(null);
    setUserProfile(null);
    setSession(null);

    // Clear localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      setLoading(true);

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        return { success: false, message: data.message || 'Login failed' };
      }

      // Store session data in localStorage
      if (data.session) {
        localStorage.setItem('access_token', data.session.access_token);
        localStorage.setItem('refresh_token', data.session.refresh_token);
        localStorage.setItem('user', JSON.stringify(data.user));

        // CRITICAL: Set the Supabase session
        const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });

        if (sessionError) {
          console.error('Failed to set session:', sessionError);
          return { success: false, message: 'Session initialization failed' };
        }

        // Manually update the state since onAuthStateChange might not trigger immediately
        if (sessionData.session && sessionData.user) {
          setSession(sessionData.session);
          setUser(sessionData.user);
          await fetchUserProfile(sessionData.user.id);
        }
      }

      return { success: true, message: 'Login successful' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'An error occurred during login' };
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setLoading(true);

      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
      }

      // Clear local state
      await clearAuthState();

      // Redirect to login page
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshSession = async (): Promise<void> => {
    try {
      const { data: { session: refreshedSession }, error } = await supabase.auth.refreshSession();

      if (error) {
        console.error('Error refreshing session:', error);
        await clearAuthState();
        return;
      }

      if (refreshedSession) {
        setSession(refreshedSession);
        setUser(refreshedSession.user);

        // Update localStorage
        localStorage.setItem('access_token', refreshedSession.access_token);
        localStorage.setItem('refresh_token', refreshedSession.refresh_token);
      }
    } catch (error) {
      console.error('Error refreshing session:', error);
      await clearAuthState();
    }
  };

  const checkAuth = async (): Promise<boolean> => {
    try {
      const { data: { session: currentSession }, error } = await supabase.auth.getSession();

      if (error || !currentSession) {
        await clearAuthState();
        return false;
      }

      // Check if session is expired
      const now = Math.floor(Date.now() / 1000);
      if (currentSession.expires_at && currentSession.expires_at < now) {
        console.log('Session expired, attempting refresh...');
        await refreshSession();
        return isAuthenticated;
      }

      return true;
    } catch (error) {
      console.error('Error checking auth:', error);
      await clearAuthState();
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    userProfile,
    session,
    loading,
    isAuthenticated,
    login,
    logout,
    refreshSession,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
