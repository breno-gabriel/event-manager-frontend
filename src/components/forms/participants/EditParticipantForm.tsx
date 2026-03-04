import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { updateParticipant as updateParticipantApi } from '@/services/participantService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { EditParticipantFormProps, ParticipantFormData } from '@/interfaces';


export default function EditParticipantForm({ participant, open, onOpenChange, events }: EditParticipantFormProps) {
    const queryClient = useQueryClient();

    const { register, handleSubmit, control, reset, formState: { errors } } = useForm<ParticipantFormData>({
        defaultValues: { name: '', email: '', event_id: '' },
    });

    useEffect(() => {
        if (participant) {
            reset({
                name: participant.name,
                email: participant.email,
                event_id: String(participant.event_id),
            });
        }
    }, [participant, reset]);

    const { mutate: updateParticipant } = useMutation({
        mutationFn: async (data: ParticipantFormData) => {
            await updateParticipantApi(participant!.id, {
                participant: { name: data.name, email: data.email, event_id: Number(data.event_id) },
            });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['participants'] });
            toast.success('Participante atualizado!');
            onOpenChange(false);
        },
        onError: () => toast.error('Não foi possível atualizar o participante.'),
    });

    const onSubmit = (data: ParticipantFormData) => {
        updateParticipant(data);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Editar Participante</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Nome *</Label>
                        <Input {...register('name', { required: 'Nome é obrigatório' })} />
                        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label>E-mail *</Label>
                        <Input type="email" {...register('email', { required: 'E-mail é obrigatório' })} />
                        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label>Evento *</Label>
                        <Controller
                            control={control}
                            name="event_id"
                            rules={{ required: 'Selecione um evento' }}
                            render={({ field }) => (
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                                    <SelectContent>
                                        {events.map(ev => (
                                            <SelectItem key={ev.id} value={String(ev.id)}>{ev.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        {errors.event_id && <p className="text-xs text-destructive">{errors.event_id.message}</p>}
                    </div>
                    <Button type="submit" className="w-full">Salvar Alterações</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
