import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Проверяем аутентификацию через cookie при загрузке
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      // Пытаемся получить данные пользователя из localStorage
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      
      // Проверяем валидность cookie через backend
      await authAPI.checkAuth();
      
      // Если проверка прошла успешно и у нас нет данных пользователя,
      // значит cookie есть, но localStorage очищен - нужно перелогиниться
      if (!savedUser) {
        setUser(null);
      }
    } catch (error) {
      // Если проверка не прошла, очищаем данные
      console.error('Не аутентифицирован:', error);
      setUser(null);
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const response = await authAPI.login(username, password);
      const { token, ...userData } = response.data;
      
      // Токен теперь в cookie, сохраняем только данные пользователя
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      console.error('Ошибка входа:', error);
      return {
        success: false,
        error: error.response?.data || 'Ошибка при входе в систему'
      };
    }
  };

  const signup = async (username, firstName, lastName, email, password) => {
    try {
      await authAPI.signup(username, firstName, lastName, email, password);
      // После успешной регистрации автоматически входим
      return await login(username, password);
    } catch (error) {
      console.error('Ошибка регистрации:', error);
      return {
        success: false,
        error: error.response?.data || 'Ошибка при регистрации'
      };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Ошибка при выходе:', error);
    }
    localStorage.removeItem('user');
    setUser(null);
  };

  const isAdmin = () => {
    return user?.role === 'ADMIN';
  };

  const value = {
    user,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
    isAdmin,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};