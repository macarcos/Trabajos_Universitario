import { createContext, useContext, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext();

// Hook para acceder al contexto de autenticacion desde cualquier componente
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // Recupera el usuario guardado (persiste la sesion al recargar)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  // Guarda token y usuario tras login/registro
  const saveSession = (data) => {
    localStorage.setItem('token', data.token);
    const userData = { _id: data._id, name: data.name, email: data.email };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    saveSession(data);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
