import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { type EventWithRules } from '@/interfaces';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, CalendarDays, MapPin, FileText, Settings, Users, CheckCircle, Clock, ShieldCheck, CalendarClock } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function EventDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: event, isLoading, isError } = useQuery({
        queryKey: ['event-details', id],
        queryFn: async () => {
            const response = await api.get<EventWithRules>(`/events/${id}`);
            return response.data;
        },
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <CalendarClock className="h-28 w-28" />
                <p className="mt-3 text-2xl">Carregando evento...</p>
            </div>
        );
    }

    if (isError || !event) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <CalendarClock className="h-28 w-28" />
                <p className="mt-3 text-2xl">Evento não encontrado.</p>
                <Button variant="outline" className="mt-4" onClick={() => navigate('/eventos')}>Voltar</Button>
            </div>
        );
    }

    const statusMap: Record<number, { label: string; variant: 'default' | 'secondary' | 'destructive' }> = {
        0: { label: 'Ativo', variant: 'default' },
        1: { label: 'Encerrado', variant: 'secondary' },
    };
    const st = statusMap[event.status] ?? statusMap[0];

    const eventParticipants = event.participants ?? [];
    const eventRules = event.checkin_rules ?? [];
    const checkedInCount = eventParticipants.filter(p => p.check_in_status).length;

    return (
        <div className="space-y-6">

            <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => navigate('/eventos')}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="flex-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold">{event.name}</h1>
                        <Badge variant={st.variant}>{st.label}</Badge>
                    </div>
                    <p className="text-muted-foreground text-sm">Detalhes do evento</p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <FileText className="h-5 w-5" /> Informações Gerais
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4">
                            <div className="flex items-center gap-3 text-sm">
                                <CalendarDays className="h-4 w-4 text-muted-foreground shrink-0" />
                                <div>
                                    <p className="text-xs text-muted-foreground">Data e Hora</p>
                                    <p className="font-medium">{format(new Date(event.date), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR })}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                                <div>
                                    <p className="text-xs text-muted-foreground">Local</p>
                                    <p className="font-medium">{event.location}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <Users className="h-4 w-4 text-muted-foreground shrink-0" />
                                <div>
                                    <p className="text-xs text-muted-foreground">Participantes</p>
                                    <p className="font-medium">{eventParticipants.length} inscritos · {checkedInCount} check-ins</p>
                                </div>
                            </div>
                            {event.description && (
                                <div className="flex items-start gap-3 text-sm">
                                    <FileText className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-muted-foreground">Descrição</p>
                                        <p className="font-medium">{event.description}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Users className="h-5 w-5" /> Participantes do Evento
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {eventParticipants.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-6">Nenhum participante inscrito neste evento.</p>
                        ) : (
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nome</TableHead>
                                            <TableHead>E-mail</TableHead>
                                            <TableHead>Check-in</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {eventParticipants.map(p => (
                                            <TableRow key={p.id}>
                                                <TableCell className="font-medium">{p.name}</TableCell>
                                                <TableCell className="text-muted-foreground">{p.email}</TableCell>
                                                <TableCell>
                                                    <Badge variant={p.check_in_status ? 'default' : 'secondary'} className="text-xs gap-1">
                                                        {p.check_in_status ? <><CheckCircle className="h-3 w-3" /> Feito</> : <><Clock className="h-3 w-3" /> Pendente</>}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader className="flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5" /> Regras de Check-in
                    </CardTitle>
                    <Button variant="outline" size="sm" className="gap-1.5" onClick={() => navigate(`/eventos/${event.id}/regras`)}>
                        <Settings className="h-3.5 w-3.5" /> Gerenciar
                    </Button>
                </CardHeader>
                <CardContent>
                    {eventRules.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-6">Nenhuma regra configurada para este evento.</p>
                    ) : (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Regra</TableHead>
                                        <TableHead>Janela</TableHead>
                                        <TableHead>Obrigatória</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {eventRules.map(rule => (
                                        <TableRow key={rule.id}>
                                            <TableCell className="font-medium">{rule.name}</TableCell>
                                            <TableCell className="text-muted-foreground">{Math.abs(rule.start_minutes)}min antes — {Math.abs(rule.end_minutes)}min depois</TableCell>
                                            <TableCell>
                                                <Badge variant={rule.is_mandatory ? 'default' : 'secondary'} className="text-xs">
                                                    {rule.is_mandatory ? 'Sim' : 'Não'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={rule.is_active ? 'default' : 'secondary'} className="text-xs">
                                                    {rule.is_active ? 'Ativa' : 'Inativa'}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
