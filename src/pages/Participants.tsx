import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, CheckCircle, Users, Search, ArrowRightLeft, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Event, Participant } from '@/interfaces';
import CreateParticipantForm from '@/components/forms/participants/CreateParticipantForm';
import EditParticipantForm from '@/components/forms/participants/EditParticipantForm';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PaginationNav from '@/components/PaginationNav';

function useDebounce<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
}

export default function Participants() {
    const queryClient = useQueryClient();

    const [createOpen, setCreateOpen] = useState(false);
    const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);
    const [transferParticipant, setTransferParticipant] = useState<Participant | null>(null);
    const [transferEventId, setTransferEventId] = useState('');
    const [search, setSearch] = useState('');
    const [eventFilter, setEventFilter] = useState('all');
    const [checkinFilter, setCheckinFilter] = useState('all');
    const [page, setPage] = useState(1);

    const debouncedSearch = useDebounce(search, 400);

    // Reset page when filters change
    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, eventFilter, checkinFilter]);

    const { data, isLoading } = useQuery({
        queryKey: ['participants', debouncedSearch, eventFilter, checkinFilter, page],
        queryFn: async () => {
            const params: Record<string, string> = { page: String(page), per_page: '7' };
            if (debouncedSearch) params.name = debouncedSearch;
            if (eventFilter !== 'all') params.event_id = eventFilter;
            if (checkinFilter !== 'all') params.check_in_status = checkinFilter === 'done' ? 'true' : 'false';
            const response = await api.get<{ participants: Participant[]; meta: { current_page: number; total_pages: number; total_count: number; per_page: number } }>('/participants', { params });
            return response.data;
        },
    });

    const participants = data?.participants ?? [];
    const meta = data?.meta;

    const { data: events = [] } = useQuery({
        queryKey: ['events'],
        queryFn: async () => {
            const response = await api.get<{ events: Event[] }>('/events');
            return response.data.events;
        },
    });

    const { mutate: checkInParticipant } = useMutation({
        mutationFn: async (id: number) => {
            await api.put(`/participants/${id}`, { participant: { check_in_status: true } });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['participants'] });
            toast.success('Check-in realizado!');
        },
        onError: () => toast.error('Não foi possível realizar o check-in.'),
    });

    const { mutate: deleteParticipant } = useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/participants/${id}`);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['participants'] });
            toast.success('Participante removido.');
        },
        onError: () => toast.error('Não foi possível remover o participante.'),
    });

    const { mutate: transferToEvent } = useMutation({
        mutationFn: async ({ id, event_id }: { id: number; event_id: number }) => {
            await api.put(`/participants/${id}`, { participant: { event_id } });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['participants'] });
            toast.success('Participante transferido!');
            setTransferParticipant(null);
            setTransferEventId('');
        },
        onError: () => toast.error('Não foi possível transferir o participante.'),
    });

    const openTransfer = (p: Participant) => {
        setTransferParticipant(p);
        setTransferEventId('');
    };

    const handleTransfer = () => {
        if (!transferParticipant || !transferEventId) return;
        transferToEvent({ id: transferParticipant.id, event_id: Number(transferEventId) });
    };

    const hasActiveFilters = debouncedSearch || eventFilter !== 'all' || checkinFilter !== 'all';

    const clearFilters = () => {
        setSearch('');
        setEventFilter('all');
        setCheckinFilter('all');
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 text-muted-foreground">
                <Loader2 className="h-12 w-12 animate-spin" />
                <p className="mt-4 text-lg font-medium">Buscando participantes...</p>
                <p className="mt-1 text-sm">Aguarde enquanto carregamos os dados</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Participantes</h1>
                    <p className="text-muted-foreground">Gerencie os participantes dos eventos</p>
                </div>
                <Button onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" /> Novo Participante
                </Button>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        className="pl-9"
                        placeholder="Buscar por nome..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <Select value={eventFilter} onValueChange={setEventFilter}>
                    <SelectTrigger className="w-full sm:w-48">
                        <SelectValue placeholder="Evento" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos os eventos</SelectItem>
                        {events.map(ev => (
                            <SelectItem key={ev.id} value={String(ev.id)}>{ev.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={checkinFilter} onValueChange={setCheckinFilter}>
                    <SelectTrigger className="w-full sm:w-40">
                        <SelectValue placeholder="Check-in" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="done">Check-in feito</SelectItem>
                        <SelectItem value="pending">Pendente</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {participants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 text-muted-foreground">
                    <Users className="h-16 w-16" />
                    <p className="mt-4 text-lg font-medium">Nenhum participante encontrado</p>
                    <p className="mt-1 text-sm">Tente ajustar os filtros ou cadastre um novo participante</p>
                    {hasActiveFilters && (
                        <Button variant="outline" className="mt-4 gap-1.5" onClick={clearFilters}>
                            <X className="h-3.5 w-3.5" /> Limpar filtros
                        </Button>
                    )}
                </div>
            ) : (
                <div className="glass-card rounded-xl overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/30">
                                <TableHead>Nome</TableHead>
                                <TableHead className="hidden sm:table-cell">E-mail</TableHead>
                                <TableHead>Evento</TableHead>
                                <TableHead>Check-in</TableHead>
                                <TableHead className="text-right">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {participants.map(p => (
                                <TableRow key={p.id}>
                                    <TableCell className="font-medium">{p.name}</TableCell>
                                    <TableCell className="text-muted-foreground hidden sm:table-cell">{p.email}</TableCell>
                                    <TableCell className="text-muted-foreground text-xs">{p.event.name}</TableCell>
                                    <TableCell>
                                        <Badge variant={p.check_in_status ? 'default' : 'secondary'} className="text-xs">
                                            {p.check_in_status ? 'Feito' : 'Pendente'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            {!p.check_in_status && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => checkInParticipant(p.id)}
                                                    title="Fazer Check-in"
                                                >
                                                    <CheckCircle className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                            <Button variant="ghost" size="sm" onClick={() => setEditingParticipant(p)} title="Editar">
                                                <Pencil className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => openTransfer(p)} title="Transferir">
                                                <ArrowRightLeft className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => deleteParticipant(p.id)} title="Remover" className="text-destructive hover:text-destructive">
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <CreateParticipantForm open={createOpen} onOpenChange={setCreateOpen} events={events} />
            <EditParticipantForm participant={editingParticipant} open={!!editingParticipant} onOpenChange={() => setEditingParticipant(null)} events={events} />

            <Dialog open={!!transferParticipant} onOpenChange={() => { setTransferParticipant(null); setTransferEventId(''); }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Transferir Participante</DialogTitle>
                    </DialogHeader>
                    {transferParticipant && (
                        <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                                Transferir <span className="font-medium text-foreground">{transferParticipant.name}</span> do evento <span className="font-medium text-foreground">{transferParticipant.event.name}</span> para:
                            </p>
                            <div className="space-y-2">
                                <Label>Novo Evento *</Label>
                                <Select value={transferEventId} onValueChange={setTransferEventId}>
                                    <SelectTrigger><SelectValue placeholder="Selecione o evento destino..." /></SelectTrigger>
                                    <SelectContent>
                                        {events.filter(ev => String(ev.id) !== String(transferParticipant.event_id)).map(ev => (
                                            <SelectItem key={ev.id} value={String(ev.id)}>{ev.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={handleTransfer} className="w-full" disabled={!transferEventId}>
                                Transferir
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <PaginationNav page={page} totalPages={meta?.total_pages ?? 1} onPageChange={setPage} />
        </div>
    );
}
