import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import LoginForm from '@/components/forms/auth/LoginForm';

export default function Login() {
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) return <Navigate to="/dashboard" replace />;

    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
            <LoginForm />
        </div>
    );
}
