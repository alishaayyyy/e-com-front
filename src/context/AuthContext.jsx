import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // App load hote hi local storage se check karo ke user logged in hy ya nahi
  useEffect(() => {
    const storedUser = localStorage.getItem('userInfo');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Backend API Base URL from .env
  const API_URL = import.meta.env.VITE_API_URL + '/api/auth';

  // Login Function
  const login = async (email, password) => {
    try {
      const { data } = await axios.post(`${API_URL}/login`, { email, password });
      
      const formattedData = {
        ...data,
        id: data.id || data._id,
      };

      setUser(formattedData);
      localStorage.setItem('userInfo', JSON.stringify(formattedData));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  };

  // Register Function
  const register = async (name, email, password) => {
    try {
      const { data } = await axios.post(`${API_URL}/register`, { name, email, password });
      
      const formattedData = {
        ...data,
        id: data.id || data._id,
      };

      setUser(formattedData);
      localStorage.setItem('userInfo', JSON.stringify(formattedData));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  // Logout Function
  const logout = () => {
    setUser(null);
    localStorage.removeItem('userInfo');
  };

  return (
    // 🔥 FIX: value mein { user, setUser, login, register, logout, loading } pass kiya
    <AuthContext.Provider value={{ user, setUser, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};