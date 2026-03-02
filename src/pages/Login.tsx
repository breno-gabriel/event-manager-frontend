import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CalendarDays, Loader2 } from 'lucide-react';

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('admin@eventos.com');
    const [password, setPassword] = useState('123456');
    const [error, setError] = useState('');


    return (
        <div className="flex min-h-screen">
            {/* Left - Branding */}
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

            {/* Right - Form */}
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

                    <form  className="space-y-5">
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

                        <Button type="submit" className="w-full" >
                        </Button>
                    </form>

                    <p className="text-xs text-muted-foreground text-center">
                        Credenciais de teste: admin@eventos.com / 123456
                    </p>
                </div>
            </div>
        </div>
    );
}
