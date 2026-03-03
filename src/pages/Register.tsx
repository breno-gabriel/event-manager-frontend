import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import RegisterForm from '@/components/forms/auth/RegisterForm';

export default function Register() {
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) return <Navigate to="/dashboard" replace />;

    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
            <RegisterForm />
        </div>
    );
}
