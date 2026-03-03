import { Navigate } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import LoginForm from '@/components/forms/auth/LoginForm';

export default function Login() {
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) return <Navigate to="/dashboard" replace />;

    return (
        <div className="flex min-h-screen">

            <div className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center bg-sidebar text-sidebar-foreground p-12">
                <div className="max-w-md text-center space-y-6">
                    <div className="flex justify-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                            <CalendarDays className="h-8 w-8" />
                        </div>
                    </div>
                    <h1 className="text-4xl font-bold text-sidebar-accent-foreground">EventOS</h1>
                    <p className="text-lg text-sidebar-muted">
                        Painel do organizador para gerenciamento completo de eventos, participantes e check-in.
                    </p>
                </div>
            </div>

            <div className="flex flex-1 flex-col justify-center px-8 lg:px-16 bg-background">
                <div className="mx-auto w-full max-w-sm space-y-8">
                    <div className="lg:hidden flex items-center gap-3 mb-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                            <CalendarDays className="h-5 w-5" />
                        </div>
                        <span className="text-2xl font-bold">EventOS</span>
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold">Entrar</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Acesse o painel do organizador
                        </p>
                    </div>

                    <LoginForm />

                </div>
            </div>
        </div>
    );
}
