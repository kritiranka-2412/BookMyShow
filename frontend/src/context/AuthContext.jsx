import { createContext, useContext, useEffect, useState } from 'react';
import { AUTH } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('bms_token');
    if (!token) { setLoading(false); return; }
    AUTH.me()
      .then((res) => setUser({ ...res.data, token }))
      .catch(() => localStorage.removeItem('bms_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await AUTH.login({ email, password });
    const { token, name, role } = res.data;
    const profile = { email, name, role, token };
    localStorage.setItem('bms_token', token);
    localStorage.setItem('bms_role', role);
    setUser(profile);
    return profile;
  };

  const register = async (form) => {
    const res = await AUTH.register(form);
    const { token, email, name, role } = res.data;
    const profile = { email, name, role, token };
    localStorage.setItem('bms_token', token);
    localStorage.setItem('bms_role', role);
    setUser(profile);
    return profile;
  };

  const logout = () => {
    localStorage.removeItem('bms_token');
    localStorage.removeItem('bms_role');
    localStorage.removeItem('bms_city');
    setUser(null);
  };

  const refreshProfile = async () => {
    const res = await AUTH.me();
    setUser((u) => ({ ...u, ...res.data }));
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
