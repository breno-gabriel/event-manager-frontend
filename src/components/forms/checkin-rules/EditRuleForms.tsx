import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { EditRuleFormProps, RuleForm } from '@/interfaces';

const toMinutesOfDay = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return (hours * 60) + minutes;
};

const minutesToTime = (minutes: number) => {
    const normalized = ((minutes % 1440) + 1440) % 1440;
    const hours = Math.floor(normalized / 60);
    const mins = normalized % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

export default function EditRuleForm({ eventId, eventMinutesOfDay, rule, open, onOpenChange }: EditRuleFormProps) {
    const queryClient = useQueryClient();

    const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<RuleForm>({
        defaultValues: {
            name: '',
            startTime: '08:30',
            endTime: '09:15',
            required: false,
        },
    });

    useEffect(() => {
        if (rule) {
            reset({
                name: rule.name,
                startTime: minutesToTime(eventMinutesOfDay + rule.start_minutes),
                endTime: minutesToTime(eventMinutesOfDay + rule.end_minutes),
                required: rule.is_mandatory,
            });
        }
    }, [rule, eventMinutesOfDay, reset]);

    const { mutate: updateRule, isPending } = useMutation({
        mutationFn: async (data: RuleForm) => {
            if (!rule) return;
            await api.patch(`/events/${eventId}`, {
                event: {
                    checkin_rules_attributes: [{
                        id: rule.id,
                        name: data.name,
                        is_mandatory: data.required,
                        is_active: rule.is_active,
                        start_minutes: toMinutesOfDay(data.startTime) - eventMinutesOfDay,
                        end_minutes: toMinutesOfDay(data.endTime) - eventMinutesOfDay,
                    }],
                },
            });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['event-rules', eventId] });
            toast.success('Regra atualizada!');
            onOpenChange(false);
        },
        onError: (error: any) => {
            const message = error?.response?.data?.error
                || error?.response?.data?.message
                || 'Não foi possível atualizar a regra.';
            toast.error(message);
        },
    });

    const onSubmit = (data: RuleForm) => {
        updateRule(data);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Editar Regra</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nome da Regra *</Label>
                        <Input
                            {...register('name', {
                                required: 'Nome da regra é obrigatório.',
                                minLength: { value: 3, message: 'O nome deve ter pelo menos 3 caracteres.' },
                            })}
                            placeholder="Ex: QR Code"
                            className={errors.name ? 'border-destructive' : ''}
                        />
                        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Liberar *</Label>
                            <Input
                                type="time"
                                {...register('startTime', {
                                    required: 'Horário de início é obrigatório.',
                                })}
                                className={errors.startTime ? 'border-destructive' : ''}
                            />
                            {errors.startTime && <p className="text-xs text-destructive">{errors.startTime.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Encerrar *</Label>
                            <Input
                                type="time"
                                {...register('endTime', {
                                    required: 'Horário de encerramento é obrigatório.',
                                    validate: (value) => {
                                        const start = watch('startTime');
                                        if (start && toMinutesOfDay(value) <= toMinutesOfDay(start)) {
                                            return 'O horário final deve ser maior que o inicial.';
                                        }
                                        return true;
                                    },
                                })}
                                className={errors.endTime ? 'border-destructive' : ''}
                            />
                            {errors.endTime && <p className="text-xs text-destructive">{errors.endTime.message}</p>}
                        </div>
                    </div>
                    <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Obrigatoriedade</Label>
                        <Switch checked={watch('required')} onCheckedChange={v => setValue('required', v)} />
                    </div>
                    <Button type="submit" className="w-full" disabled={isPending}>
                        Salvar Alterações
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
