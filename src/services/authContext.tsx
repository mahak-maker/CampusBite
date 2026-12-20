import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, VerificationStatus } from '../types';
import {
  getUsers,
  getUserById,
  getUserByEmail,
  saveUser,
  updateUserProfile,
  initCampusBiteStorage,
  subscribeToStore,
} from './storage';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isApproved: boolean;
  login: (
    email: string,
    password: string,
    targetRole?: UserRole
  ) => { success: boolean; message: string };
  register: (userData: Omit<User, 'id' | 'createdAt' | 'verificationStatus'>) => {
    success: boolean;
    message: string;
  };
  updateProfile: (updates: Partial<User>) => { success: boolean; message: string };
  switchDemoRole: (role: UserRole) => void;
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_USER_SESSION_KEY = 'campusbite_active_user_id';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Initialize storage once without defaulting to any logged-in user
  useEffect(() => {
    initCampusBiteStorage();
    const activeId = localStorage.getItem(CURRENT_USER_SESSION_KEY);
    if (activeId) {
      const user = getUserById(activeId);
      if (user) {
        setCurrentUser(user);
      }
    }
  }, []);

  // Subscribe to changes in users from storage
  useEffect(() => {
    const unsubscribe = subscribeToStore(() => {
      if (currentUser) {
        const fresh = getUserById(currentUser.id);
        if (fresh) {
          setCurrentUser({ ...fresh });
        }
      }
    });
    return unsubscribe;
  }, [currentUser?.id]);

  const refreshUser = () => {
    if (currentUser) {
      const fresh = getUserById(currentUser.id);
      if (fresh) setCurrentUser({ ...fresh });
    }
  };

  const login = (
    email: string,
    password: string,
    targetRole?: UserRole
  ): { success: boolean; message: string } => {
    const user = getUserByEmail(email.trim());
    if (!user) {
      return {
        success: false,
        message: 'No account found with this email. Please check your credentials or register.',
      };
    }

    if (targetRole && user.role !== targetRole) {
      return {
        success: false,
        message: `This account is registered as ${user.role.toUpperCase()}. Please use the dedicated ${user.role.toUpperCase()} Login Portal.`,
      };
    }

    if (!password || (user.password && user.password !== password)) {
      return {
        success: false,
        message: 'Incorrect password. Please check your password and try again.',
      };
    }

    setCurrentUser(user);
    localStorage.setItem(CURRENT_USER_SESSION_KEY, user.id);
    return { success: true, message: `Welcome back, ${user.name}!` };
  };

  const register = (
    userData: Omit<User, 'id' | 'createdAt' | 'verificationStatus'>
  ): { success: boolean; message: string } => {
    const existing = getUserByEmail(userData.email);
    if (existing) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    if (!userData.password || userData.password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }

    const verificationStatus: VerificationStatus = userData.role === 'admin' ? 'approved' : 'pending';

    const newUser: User = {
      ...userData,
      id: `user_${userData.role}_${Date.now()}`,
      verificationStatus,
      createdAt: new Date().toISOString(),
      deliveriesCompleted: userData.role === 'volunteer' ? 0 : undefined,
      availability: userData.role === 'volunteer' ? 'available' : undefined,
    };

    saveUser(newUser);
    setCurrentUser(newUser);
    localStorage.setItem(CURRENT_USER_SESSION_KEY, newUser.id);

    return {
      success: true,
      message:
        newUser.role === 'admin'
          ? 'Registration successful.'
          : 'Registration submitted! Your account credentials are now under admin review.',
    };
  };

  const updateProfile = (updates: Partial<User>): { success: boolean; message: string } => {
    if (!currentUser) {
      return { success: false, message: 'You must be logged in to update your profile.' };
    }

    if (updates.email && updates.email.toLowerCase() !== currentUser.email.toLowerCase()) {
      const conflict = getUserByEmail(updates.email);
      if (conflict && conflict.id !== currentUser.id) {
        return { success: false, message: 'Another account is already using that email address.' };
      }
    }

    const updated = updateUserProfile(currentUser.id, updates);
    if (!updated) {
      return { success: false, message: 'Unable to update profile.' };
    }

    setCurrentUser({ ...updated });
    return { success: true, message: 'Your profile details have been saved.' };
  };

  const switchDemoRole = (role: UserRole) => {
    const users = getUsers();
    const demo = users.find((u) => u.role === role);
    if (demo) {
      setCurrentUser(demo);
      localStorage.setItem(CURRENT_USER_SESSION_KEY, demo.id);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(CURRENT_USER_SESSION_KEY);
  };

  const isAuthenticated = !!currentUser;
  const isApproved =
    currentUser?.role === 'admin' || currentUser?.verificationStatus === 'approved';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        isApproved,
        login,
        register,
        updateProfile,
        switchDemoRole,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
