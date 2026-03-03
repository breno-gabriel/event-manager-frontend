import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, CheckCircle, Users } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Event, Participant } from '@/types';
import CreateParticipantForm from '@/components/CreateParticipantForm';
import EditParticipantForm from '@/components/EditParticipantForm';

export default function Participants() {
    const queryClient = useQueryClient();

    const [createOpen, setCreateOpen] = useState(false);
    const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);

    const { data: participants = [], isLoading } = useQuery({
        queryKey: ['participants'],
        queryFn: async () => {
            const response = await api.get<Participant[]>('/participants');
            return response.data;
        },
    });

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

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <Users className="h-28 w-28" />
                <p className="mt-3 text-2xl">Carregando participantes...</p>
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

            {/* Table */}
            {participants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                    <p className="text-sm">Nenhum participante encontrado.</p>
                </div>
            ) : (
                <div className="glass-card rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/30">
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nome</th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">E-mail</th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Evento</th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Check-in</th>
                                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {participants.map(p => (
                                    <tr key={p.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                                        <td className="px-4 py-3 font-medium">{p.name}</td>
                                        <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{p.email}</td>
                                        <td className="px-4 py-3 text-muted-foreground text-xs">{p.event.name}</td>
                                        <td className="px-4 py-3">
                                            <Badge variant={p.check_in_status ? 'default' : 'secondary'} className="text-xs">
                                                {p.check_in_status ? 'Feito' : 'Pendente'}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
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
                                                <Button variant="ghost" size="sm" onClick={() => deleteParticipant(p.id)} title="Remover" className="text-destructive hover:text-destructive">
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <CreateParticipantForm open={createOpen} onOpenChange={setCreateOpen} events={events} />
            <EditParticipantForm participant={editingParticipant} open={!!editingParticipant} onOpenChange={() => setEditingParticipant(null)} events={events} />
        </div>
    );
}
