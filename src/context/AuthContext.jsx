import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import {
  getUserPermissions,
  hasPermission as rbacHasPermission,
  hasAnyPermission as rbacHasAnyPermission,
  canAccessTab as rbacCanAccessTab,
  normalizeRoleKey,
} from '../utils/rbac';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('soilex_token'));
  const [loading, setLoading] = useState(true);
  const [authConfig, setAuthConfig] = useState({
    env: 'development',
    exposeDemoLogin: false,
    allowDemoSwitch: false,
  });

  const logout = useCallback(() => {
    localStorage.removeItem('soilex_token');
    localStorage.removeItem('soilex_user');
    api.setToken(null);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    api.getAuthConfig().then((cfg) => {
      if (cfg) setAuthConfig(cfg);
    });
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('soilex:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('soilex:unauthorized', handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    if (token) {
      api.setToken(token);
      api.getProfile().then((profile) => {
        if (profile) {
          localStorage.setItem('soilex_user', JSON.stringify(profile));
          setUser(profile);
        } else {
          logout();
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [token, logout]);

  const login = async (email, password) => {
    const result = await api.login(email, password);
    if (result && result.accessToken) {
      const newToken = result.accessToken;
      localStorage.setItem('soilex_token', newToken);
      localStorage.setItem('soilex_user', JSON.stringify(result.user));
      api.setToken(newToken);
      setToken(newToken);
      setUser(result.user);
      return { success: true };
    }
    return {
      success: false,
      message: 'Invalid email or password, inactive account, or backend unavailable.',
    };
  };

  const switchUser = async (email) => {
    const result = await api.switchUser(email);
    if (result && result.accessToken) {
      const newToken = result.accessToken;
      localStorage.setItem('soilex_token', newToken);
      localStorage.setItem('soilex_user', JSON.stringify(result.user));
      api.setToken(newToken);
      setToken(newToken);
      setUser(result.user);
      return { success: true, user: result.user };
    }
    return { success: false, message: 'Switch rejected: insufficient permissions or inactive user.' };
  };

  const refreshProfile = useCallback(async () => {
    const profile = await api.getProfile();
    if (profile) {
      localStorage.setItem('soilex_user', JSON.stringify(profile));
      setUser(profile);
    }
  }, []);

  const permissions = getUserPermissions(user);
  const normalizedRole = normalizeRoleKey(user?.role);
  const hasPermission = useCallback((permCode) => rbacHasPermission(user, permCode), [user]);
  const hasAnyPermission = useCallback((permCodes) => rbacHasAnyPermission(user, permCodes), [user]);
  const canAccessTab = useCallback((tabId) => rbacCanAccessTab(user, tabId), [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authConfig,
        login,
        logout,
        switchUser,
        refreshProfile,
        permissions,
        normalizedRole,
        hasPermission,
        hasAnyPermission,
        canAccessTab,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
