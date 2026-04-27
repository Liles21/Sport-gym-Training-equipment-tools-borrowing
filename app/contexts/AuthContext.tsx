'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  updateProfile: (name: string, email: string) => Promise<{ success: boolean; error?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  isLoading: boolean;
  getAllUsers: () => User[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = 'gym_users';
const CURRENT_USER_KEY = 'gym_current_user';

// Demo users
const DEMO_USERS: User[] = [
  {
    id: 'admin-001',
    email: 'admin@gym.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin'
  },
  {
    id: 'borrower-001',
    email: 'borrower@gym.com',
    password: 'borrower123',
    name: 'Borrower User',
    role: 'borrower'
  }
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize storage with demo users if empty
  useEffect(() => {
    const storedUsers = localStorage.getItem(USERS_KEY);
    if (!storedUsers) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEMO_USERS));
    }
    
    const storedCurrentUser = localStorage.getItem(CURRENT_USER_KEY);
    if (storedCurrentUser) {
      setUser(JSON.parse(storedCurrentUser));
    }
    setIsLoading(false);
  }, []);

  const getAllUsers = useCallback((): User[] => {
    const storedUsers = localStorage.getItem(USERS_KEY);
    return storedUsers ? JSON.parse(storedUsers) : [];
  }, []);

  const saveUsers = useCallback((users: User[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const users = getAllUsers();
    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(foundUser));
      return true;
    }
    return false;
  }, [getAllUsers]);

  const register = useCallback(async (
    email: string, 
    password: string, 
    name: string, 
    role: UserRole
  ): Promise<boolean> => {
    const users = getAllUsers();
    
    // Check if email already exists
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return false;
    }

    const newUser: User = {
      id: `${role}-${Date.now()}`,
      email: email.toLowerCase(),
      password,
      name,
      role
    };

    users.push(newUser);
    saveUsers(users);
    
    setUser(newUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return true;
  }, [getAllUsers, saveUsers]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  }, []);

  const updateProfile = useCallback(async (
    name: string, 
    email: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Not logged in' };

    const users = getAllUsers();
    
    // Check if email is taken by another user
    const emailExists = users.some(u => 
      u.email.toLowerCase() === email.toLowerCase() && u.id !== user.id
    );
    
    if (emailExists) {
      return { success: false, error: 'Email already in use' };
    }

    const updatedUser = { ...user, name, email: email.toLowerCase() };
    const updatedUsers = users.map(u => u.id === user.id ? updatedUser : u);
    
    saveUsers(updatedUsers);
    setUser(updatedUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
    
    return { success: true };
  }, [user, getAllUsers, saveUsers]);

  const changePassword = useCallback(async (
    currentPassword: string, 
    newPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Not logged in' };

    if (user.password !== currentPassword) {
      return { success: false, error: 'Current password is incorrect' };
    }

    if (newPassword.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' };
    }

    const users = getAllUsers();
    const updatedUser = { ...user, password: newPassword };
    const updatedUsers = users.map(u => u.id === user.id ? updatedUser : u);
    
    saveUsers(updatedUsers);
    setUser(updatedUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
    
    return { success: true };
  }, [user, getAllUsers, saveUsers]);

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      isLoading,
      getAllUsers
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
