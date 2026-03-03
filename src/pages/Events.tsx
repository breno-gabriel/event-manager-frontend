import EventCard from '@/components/EventCard';
import EventTable from '@/components/EventTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import type { Event } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LayoutGrid, List, Plus, CalendarClock, Search, X, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function Events() {
    const { token } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
    const [eventToDelete, setEventToDelete] = useState<Event | null>(null);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | '0' | '1'>('all');
    const [locationFilter, setLocationFilter] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [page, setPage] = useState(1);
    const perPage = 9;

    const { data, isLoading, isError } = useQuery({
        queryKey: ['events', token, search, statusFilter, locationFilter, dateFrom, dateTo, page],
        queryFn: async () => {
            const params: Record<string, string> = {};
            if (search) params.name = search;
            if (statusFilter !== 'all') params.status = statusFilter;
            if (locationFilter) params.location = locationFilter;
            if (dateFrom) params.date_from = dateFrom;
            if (dateTo) params.date_to = dateTo;
            params.page = String(page);
            params.per_page = String(perPage);

            const response = await api.get<{ events: Event[]; meta: { current_page: number; total_pages: number; total_count: number; per_page: number } }>('/events', { params });
            return {
                events: response.data.events,
                totalPages: response.data.meta.total_pages,
            };
        },
    });

    const events = data?.events ?? [];
    const totalPages = data?.totalPages ?? 1;

    useEffect(() => {
        setPage(1);
    }, [search, statusFilter, locationFilter, dateFrom, dateTo]);

    const hasActiveFilters = search || statusFilter !== 'all' || locationFilter || dateFrom || dateTo;

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('all');
        setLocationFilter('');
        setDateFrom('');
        setDateTo('');
    };

    const getPageNumbers = () => {
        const pages: (number | 'ellipsis')[] = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (page > 3) pages.push('ellipsis');
            const start = Math.max(2, page - 1);
            const end = Math.min(totalPages - 1, page + 1);
            for (let i = start; i <= end; i++) pages.push(i);
            if (page < totalPages - 2) pages.push('ellipsis');
            pages.push(totalPages);
        }
        return pages;
    };

    const { mutate: deleteEvent, isPending: isDeleting } = useMutation({
        mutationFn: async (eventId: string) => {
            await api.delete(`/events/${eventId}`);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['events'] });
            toast.success('Evento excluído com sucesso!');
            setEventToDelete(null);
        },
        onError: () => {
            toast.error('Não foi possível excluir o evento.');
        },
    });

    const handleConfirmDelete = () => {
        if (!eventToDelete) return;
        deleteEvent(eventToDelete.id);
    };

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
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Buscar por nome..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Button
                        variant={showFilters ? 'default' : 'outline'}
                        size="sm"
                        className="gap-1.5 shrink-0"
                        onClick={() => setShowFilters(prev => !prev)}
                    >
                        <SlidersHorizontal className="h-4 w-4" />
                        Filtros
                        {hasActiveFilters && (
                            <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary-foreground text-primary text-[10px] font-bold">
                                !
                            </span>
                        )}
                    </Button>
                    <div className="flex gap-1 border rounded-md p-0.5">
                        <Button variant={viewMode === 'cards' ? 'default' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('cards')}>
                            <LayoutGrid className="h-4 w-4" />
                        </Button>
                        <Button variant={viewMode === 'table' ? 'default' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('table')}>
                            <List className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {showFilters && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="flex-1">
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label>
                            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as 'all' | '0' | '1')}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Todos" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todos</SelectItem>
                                    <SelectItem value="0">Ativo</SelectItem>
                                    <SelectItem value="1">Encerrado</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex-1">
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Local</label>
                            <Input
                                placeholder="Filtrar por local..."
                                value={locationFilter}
                                onChange={e => setLocationFilter(e.target.value)}
                            />
                        </div>
                        <div className="flex-1">
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Período de</label>
                            <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                        </div>
                        <div className="flex-1">
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Período até</label>
                            <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
                        </div>
                        {hasActiveFilters && (
                            <Button variant="ghost" size="sm" className="gap-1.5 shrink-0" onClick={clearFilters}>
                                <X className="h-3.5 w-3.5" /> Limpar
                            </Button>
                        )}
                    </div>
                )}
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
                    {hasActiveFilters && (
                        <Button variant="outline" className="mt-4 gap-1.5" onClick={clearFilters}>
                            <X className="h-3.5 w-3.5" /> Limpar filtros
                        </Button>
                    )}
                </div>
            ) : viewMode === 'cards' ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map(event => (
                        <EventCard
                            key={event.id}
                            event={event}
                            onEdit={() => navigate(`/eventos/${event.id}/editar`)}
                            onRules={() => navigate(`/eventos/${event.id}/regras`)}
                            onDetails={() => navigate(`/eventos/${event.id}`)}
                            onDelete={() => setEventToDelete(event)}
                        />
                    ))}
                </div>
            ) : (
                <EventTable
                    events={events}
                    onRules={(event) => navigate(`/eventos/${event.id}/regras`)}
                    onEdit={(event) => navigate(`/eventos/${event.id}/editar`)}
                    onDetails={(event) => navigate(`/eventos/${event.id}`)}
                    onDelete={(event) => setEventToDelete(event)}
                />
            )}

            {totalPages > 1 && (
                <Pagination>
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                className={page <= 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                            />
                        </PaginationItem>
                        {getPageNumbers().map((p, i) =>
                            p === 'ellipsis' ? (
                                <PaginationItem key={`ellipsis-${i}`}>
                                    <PaginationEllipsis />
                                </PaginationItem>
                            ) : (
                                <PaginationItem key={p}>
                                    <PaginationLink
                                        isActive={p === page}
                                        onClick={() => setPage(p)}
                                        className="cursor-pointer"
                                    >
                                        {p}
                                    </PaginationLink>
                                </PaginationItem>
                            )
                        )}
                        <PaginationItem>
                            <PaginationNext
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                className={page >= totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            )}

            <Dialog open={!!eventToDelete} onOpenChange={open => !open && setEventToDelete(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmar exclusão</DialogTitle>
                        <DialogDescription>
                            {eventToDelete
                                ? `Tem certeza que deseja excluir o evento "${eventToDelete.name}"?`
                                : 'Tem certeza que deseja excluir este evento?'}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setEventToDelete(null)} disabled={isDeleting}>
                            Cancelar
                        </Button>
                        <Button type="button" variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
                            {isDeleting ? 'Excluindo...' : 'Excluir'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}

