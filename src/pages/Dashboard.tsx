import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CalendarDays, Users, CheckCircle2, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Event, Participant } from '@/interfaces';

export default function Dashboard() {
    const { data: events = [], isLoading: loadingEvents } = useQuery<Event[]>({
        queryKey: ['events'],
        queryFn: async () => {
            const res = await api.get('/events', { params: { per_page: 1000 } });
            return res.data.events;
        },
    });

    const { data: participants = [], isLoading: loadingParticipants } = useQuery<Participant[]>({
        queryKey: ['participants'],
        queryFn: async () => {
            const res = await api.get('/participants', { params: { per_page: 1000 } });
            return res.data.participants;
        },
    });

    const isLoading = loadingEvents || loadingParticipants;

    const totalEvents = events.length;
    const totalParticipants = participants.length;
    const activeEvents = events.filter(e => e.status === 0).length;
    const checkedIn = participants.filter(p => p.check_in_status).length;

    const upcomingEvents = events
        .filter(e => e.status === 0 && new Date(e.date) >= new Date())
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 5);

    const recentCheckins = participants
        .filter(p => p.check_in_status)
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
        .slice(0, 5);

    const stats = [
        { label: 'Total de Eventos', value: totalEvents, icon: CalendarDays, color: 'text-primary' },
        { label: 'Eventos Ativos', value: activeEvents, icon: Clock, color: 'text-yellow-500' },
        { label: 'Participantes', value: totalParticipants, icon: Users, color: 'text-blue-500' },
        { label: 'Check-ins Feitos', value: checkedIn, icon: CheckCircle2, color: 'text-green-500' },
    ];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <p className="text-muted-foreground">Visão geral dos seus eventos</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map(({ label, value, icon: Icon, color }) => (
                    <Card key={label}>
                        <CardContent className="p-5">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">{label}</span>
                                <Icon className={`h-5 w-5 ${color}`} />
                            </div>
                            <p className="mt-2 text-3xl font-bold">{value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Próximos Eventos</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {upcomingEvents.length === 0 ? (
                            <p className="text-sm text-muted-foreground">Nenhum evento próximo.</p>
                        ) : (
                            <div className="space-y-3">
                                {upcomingEvents.map(event => (
                                    <div key={event.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-3">
                                        <div>
                                            <p className="font-medium text-sm">{event.name}</p>
                                            <p className="text-xs text-muted-foreground">{event.location}</p>
                                        </div>
                                        <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                                            {format(new Date(event.date), "dd MMM, HH:mm", { locale: ptBR })}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Check-ins Recentes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {recentCheckins.length === 0 ? (
                            <p className="text-sm text-muted-foreground">Nenhum check-in recente.</p>
                        ) : (
                            <div className="space-y-3">
                                {recentCheckins.map(p => (
                                    <div key={p.id} className="flex items-center gap-3 rounded-lg bg-muted/50 px-4 py-3">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/10 text-green-500">
                                            <CheckCircle2 className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{p.name}</p>
                                            <p className="text-xs text-muted-foreground truncate">{p.event.name}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
