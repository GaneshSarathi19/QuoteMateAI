import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType, RegisterData } from '../types';
import { getUsers, addUser, getUserByEmail } from '../utils/storage';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session with better error handling
    const savedUser = localStorage.getItem('quotemate_current_user');
    const sessionExpiry = localStorage.getItem('quotemate_session_expiry');
    
    if (savedUser && sessionExpiry) {
      const expiryTime = parseInt(sessionExpiry);
      const currentTime = Date.now();
      
      // Check if session is still valid (24 hours)
      if (currentTime < expiryTime) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
        } catch (error) {
          console.error('Error parsing saved user:', error);
          // Clear corrupted session data
          localStorage.removeItem('quotemate_current_user');
          localStorage.removeItem('quotemate_session_expiry');
        }
      } else {
        // Session expired, clear data
        localStorage.removeItem('quotemate_current_user');
        localStorage.removeItem('quotemate_session_expiry');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const foundUser = getUserByEmail(email);
      if (foundUser) {
        // In a real app, you'd verify the password hash
        setUser(foundUser);
        
        // Set session data with 24-hour expiry
        const expiryTime = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
        localStorage.setItem('quotemate_current_user', JSON.stringify(foundUser));
        localStorage.setItem('quotemate_session_expiry', expiryTime.toString());
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const register = async (userData: RegisterData): Promise<boolean> => {
    try {
      // Check if user already exists
      const existingUser = getUserByEmail(userData.email);
      if (existingUser) {
        return false;
      }

      const newUser = addUser(userData);
      setUser(newUser);
      
      // Set session data with 24-hour expiry
      const expiryTime = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
      localStorage.setItem('quotemate_current_user', JSON.stringify(newUser));
      localStorage.setItem('quotemate_session_expiry', expiryTime.toString());
      
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('quotemate_current_user');
    localStorage.removeItem('quotemate_session_expiry');
  };

  // Function to extend session
  const extendSession = () => {
    if (user) {
      const expiryTime = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
      localStorage.setItem('quotemate_session_expiry', expiryTime.toString());
    }
  };

  // Auto-extend session on user activity
  useEffect(() => {
    if (user) {
      const handleUserActivity = () => {
        extendSession();
      };

      // Listen for user activity
      window.addEventListener('click', handleUserActivity);
      window.addEventListener('keypress', handleUserActivity);
      window.addEventListener('scroll', handleUserActivity);

      return () => {
        window.removeEventListener('click', handleUserActivity);
        window.removeEventListener('keypress', handleUserActivity);
        window.removeEventListener('scroll', handleUserActivity);
      };
    }
  }, [user]);

  const value: AuthContextType = {
    user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};