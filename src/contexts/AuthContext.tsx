import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User } from '@/interfaces';

interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const savedToken = localStorage.getItem('auth_token');
        const savedUser = localStorage.getItem('auth_user');
        if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(JSON.parse(savedUser));
        }
        setIsLoading(false);
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const response = await fetch('http://localhost:3000/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            const message = data?.message || 'Falha ao realizar login';
            throw new Error(message);
        }

        const receivedToken = data?.token || data?.accessToken || data?.access_token;
        const receivedUser = data?.user;

        if (!receivedToken) {
            throw new Error('Resposta de login inválida: token não encontrado');
        }

        const parsedUser: User = {
            id: String(receivedUser?.id ?? '0'),
            name: String(receivedUser?.name ?? 'Usuário'),
            email: String(receivedUser?.email ?? email),
        };

        setUser(parsedUser);
        setToken(receivedToken);
        localStorage.setItem('auth_token', receivedToken);
        localStorage.setItem('auth_user', JSON.stringify(parsedUser));
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
