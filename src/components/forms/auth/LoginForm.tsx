import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, CalendarDays } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginForm() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const loginMutation = useMutation({
        mutationFn: ({ email, password }: { email: string; password: string }) =>
            login(email, password),
        onSuccess: () => {
            navigate('/dashboard');
        },
        onError: (err) => {
            setError(err instanceof Error ? err.message : 'Erro ao entrar');
        },
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        await loginMutation.mutateAsync({ email, password });
    };

    return (
        <div className="w-full max-w-md space-y-8 rounded-xl border border-border bg-card p-8 shadow-sm">
            <div className="flex flex-col items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <CalendarDays className="h-6 w-6" />
                </div>
                <span className="text-2xl font-bold">Event Manager</span>
            </div>

            <div className="text-center">
                <h2 className="text-2xl font-bold">Entrar</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Acesse o painel do organizador
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="seu@email.com"
                        required
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password">Senha</Label>
                    <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="••••••"
                        required
                    />
                </div>

                {error && (
                    <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                        {error}
                    </div>
                )}

                <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                    {loginMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {loginMutation.isPending ? 'Entrando...' : 'Entrar'}
                </Button>

                <p className="text-sm text-muted-foreground text-center">
                    Não tem uma conta?{' '}
                    <Link to="/register" className="text-primary hover:underline font-medium">
                        Cadastre-se
                    </Link>
                </p>
            </form>
        </div>
    );
}
