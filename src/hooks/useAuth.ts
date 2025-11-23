// ============================================
// Authentication Hooks
// ============================================

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, getCurrentUserId, getCurrentUserRole } from '../lib/supabase';
import type { User, UserRole } from '../types/database';

export function useAuth() {
  const [authUser, setAuthUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuthUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { authUser, loading };
}

export function useUser() {
  const { authUser } = useAuth();
  
  return useQuery({
    queryKey: ['user', authUser?.id],
    queryFn: async () => {
      if (!authUser) return null;
      
      const userId = await getCurrentUserId();
      if (!userId) return null;

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data as User;
    },
    enabled: !!authUser,
  });
}

export function useUserRole() {
  const { authUser } = useAuth();
  
  return useQuery({
    queryKey: ['userRole', authUser?.id],
    queryFn: async () => {
      if (!authUser) return null;
      return await getCurrentUserRole();
    },
    enabled: !!authUser,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['userRole'] });
    },
  });
}

export function useSignUp() {
  return useMutation({
    mutationFn: async ({ email, password, fullName }: { email: string; password: string; fullName?: string }) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) throw error;
      return data;
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

// Helper function to create user profile after signup
export async function createUserProfile(email: string, fullName: string, role: UserRole = 'manager') {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Create user record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .insert({
      email,
      full_name: fullName,
      role,
    })
    .select()
    .single();

  if (userError) throw userError;
  if (!userData) throw new Error('Failed to create user');

  // Create profile link
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      auth_user_id: user.id,
      user_id: userData.id,
    });

  if (profileError) throw profileError;
  return userData;
}

