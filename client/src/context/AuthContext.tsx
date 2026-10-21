import React, { createContext, useContext, useState, useEffect } from 'react';
import { IUser } from '../types/index.js';
import { api } from '../services/api.js';
import { useToast } from './ToastContext.js';

interface AuthContextType {
  user: IUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, vehicle?: any) => Promise<void>;
  logout: () => void;
  isFavourite: (stationId: string) => boolean;
  toggleFavourite: (stationId: string) => Promise<void>;
  isAdmin: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { showToast } = useToast();

  const fetchUser = async () => {
    const token = localStorage.getItem('ev_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const u = await api.getMe();
      setUser(u);
    } catch (err) {
      console.warn('Session expired or invalid token');
      localStorage.removeItem('ev_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem('ev_token', res.token);
    setUser(res.user);
    showToast(`Welcome back, ${res.user.name}!`, 'success');
  };

  const register = async (name: string, email: string, password: string, vehicle?: any) => {
    const res = await api.register(name, email, password, vehicle);
    localStorage.setItem('ev_token', res.token);
    setUser(res.user);
    showToast('Account registered successfully!', 'success');
  };

  const logout = () => {
    localStorage.removeItem('ev_token');
    setUser(null);
    showToast('Logged out successfully.', 'info');
  };

  const isFavourite = (stationId: string): boolean => {
    return Boolean(user?.favourites?.includes(stationId));
  };

  const toggleFavourite = async (stationId: string) => {
    if (!user) {
      showToast('Please log in to save favourite stations.', 'info');
      return;
    }

    const currentlyFav = isFavourite(stationId);
    try {
      if (currentlyFav) {
        const updatedIds = await api.removeFavourite(stationId);
        setUser({ ...user, favourites: updatedIds });
        showToast('Station removed from favourites.', 'info');
      } else {
        const updatedIds = await api.addFavourite(stationId);
        setUser({ ...user, favourites: updatedIds });
        showToast('Station saved to favourites!', 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Error updating favourites', 'error');
    }
  };

  const refreshUser = async () => {
    await fetchUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isFavourite,
        toggleFavourite,
        isAdmin: user?.role === 'admin',
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
