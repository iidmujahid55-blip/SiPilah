import React, { createContext, useState, useEffect } from 'react';
import api from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            const storedToken = api.getToken();
            const storedUser = localStorage.getItem('sipilah_user');

            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));

                // Verify session with backend
                const res = await api.get('/users/me');
                if (res.success) {
                    setUser(res.data);
                    localStorage.setItem('sipilah_user', JSON.stringify(res.data));
                } else {
                    // Token invalid or server down — clear session
                    console.warn('Session verification failed:', res.message);
                    api.clearToken();
                    localStorage.removeItem('sipilah_user');
                    setToken(null);
                    setUser(null);
                }
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        const res = await api.post('/auth/login', { email, password });
        setLoading(false);

        if (res.success) {
            setToken(res.data.token);
            setUser(res.data.user);
            api.setToken(res.data.token);
            localStorage.setItem('sipilah_user', JSON.stringify(res.data.user));
            return { success: true };
        }
        return { success: false, message: res.message || 'Login failed' };
    };

    const register = async (name, email, password) => {
        setLoading(true);
        const res = await api.post('/auth/register', { name, email, password });
        setLoading(false);

        if (res.success) {
            setToken(res.data.token);
            setUser(res.data.user);
            api.setToken(res.data.token);
            localStorage.setItem('sipilah_user', JSON.stringify(res.data.user));
            return { success: true };
        }
        return { success: false, message: res.message || 'Registration failed' };
    };

    const googleLogin = async (email, name, avatar) => {
        setLoading(true);
        const res = await api.post('/auth/google', { email, name, avatar });
        setLoading(false);

        if (res.success) {
            setToken(res.data.token);
            setUser(res.data.user);
            api.setToken(res.data.token);
            localStorage.setItem('sipilah_user', JSON.stringify(res.data.user));
            return { success: true };
        }
        return { success: false, message: res.message || 'Google Auth failed' };
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        api.clearToken();
        localStorage.removeItem('sipilah_user');
    };

    const updateUserLocally = (updatedData) => {
        setUser((prev) => {
            const newU = { ...prev, ...updatedData };
            localStorage.setItem('sipilah_user', JSON.stringify(newU));
            return newU;
        });
    };

    const value = {
        user,
        token,
        loading,
        login,
        register,
        googleLogin,
        logout,
        updateUserLocally
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
