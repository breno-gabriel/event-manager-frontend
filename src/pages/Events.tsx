import EventCard from '@/components/EventCard';
import EventTable from '@/components/EventTable';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import type { Event } from '@/types';
import { useQuery } from '@tanstack/react-query';
import { LayoutGrid, List, Plus, CalendarClock } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Events() {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

    const {
        data: events = [],
        isLoading,
        isError,
    } = useQuery({
        queryKey: ['events', token],
        queryFn: async () => {
            const response = await api.get<Event[]>('/events');

            return response.data;
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Eventos</h1>
                    <p className="text-muted-foreground">Gerencie seus eventos</p>
                </div>
                <Button onClick={() => navigate('/eventos/novo')}><Plus className="h-4 w-4 mr-2" />Novo Evento</Button>
            </div>

            <div className="space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex gap-1 border rounded-md p-0.5">
                        <Button variant={viewMode === 'cards' ? 'default' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('cards')}>
                            <LayoutGrid className="h-4 w-4" />
                        </Button>
                        <Button variant={viewMode === 'table' ? 'default' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('table')}>
                            <List className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                    <CalendarClock className="h-28 w-28" />
                    <p className="mt-3 text-2xl">Carregando eventos...</p>
                </div>
            ) : isError ? (
                <div className="flex flex-col items-center justify-center py-16 text-destructive">
                    <CalendarClock className="h-28 w-28" />
                    <p className="mt-3 text-2xl">Erro ao buscar eventos da API.</p>
                </div>
            ) : events.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                    <CalendarClock className="h-28 w-28" />
                    <p className="mt-3 text-2xl">Nenhum evento encontrado.</p>
                </div>
            ) : viewMode === 'cards' ? (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {events.map(event => (
                            <EventCard key={event.id} event={event} />
                        ))}
                    </div>
                </>
            ) : (
                <>
                    <EventTable events={events} />
                </>
            )}

        </div>
    );
}

