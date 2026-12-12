import { createContext, useContext, useEffect, useState } from 'react';
import { fetchMe, loginUser, registerUser } from '../services/authService';

const AuthContext = createContext(null);

// Holds the logged-in user and exposes login / register / logout to the whole app.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On page load, if a token is saved, ask the backend who we are.
  useEffect(() => {
    if (!localStorage.getItem('token')) { setLoading(false); return; }
    fetchMe()
      .then(setUser)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = ({ token, user: u }) => {
    localStorage.setItem('token', token);
    setUser(u);
  };

  const login = async (credentials) => saveSession(await loginUser(credentials));
  const register = async (data) => saveSession(await registerUser(data));
  const logout = () => { localStorage.removeItem('token'); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
