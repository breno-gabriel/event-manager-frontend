import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CheckinRulesCard from '@/components/CheckinRulesCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, ArrowLeft, FileText, CheckCircle, CalendarClock } from 'lucide-react';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import { api } from '@/lib/api';
import type { Event, RuleForm, NewEventFormData } from '@/interfaces';
import { useFieldArray, useForm } from 'react-hook-form';

const createEmptyRule = (): RuleForm => ({
    name: '',
    startTime: '08:30',
    endTime: '09:30',
    required: true,
});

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

const normalizeStatus = (status: unknown): Event['status'] => {
    if (status === 0 || status === '0' || status === 'active') return 0;
    return 1;
};

const getErrorMessage = (error: unknown) => {
    const fallback = 'Não foi possível atualizar o evento. Tente novamente.';

    const firstText = (value: unknown) => {
        if (typeof value === 'string' && value.trim()) return value;
        if (Array.isArray(value) && typeof value[0] === 'string' && value[0].trim()) return value[0];
        return null;
    };

    if (error instanceof AxiosError) {
        const responseData = error.response?.data;

        const directMessage = firstText(responseData?.message) ?? firstText(responseData?.base) ?? firstText(responseData?.errors);
        if (directMessage) return directMessage;

        if (responseData?.errors && typeof responseData.errors === 'object') {
            const nestedMessage = Object.values(responseData.errors)
                .map(firstText)
                .find(Boolean);

            if (nestedMessage) return nestedMessage;
        }
    }

    if (error instanceof Error && error.message.trim()) return error.message;

    return fallback;
};

export default function EditEvent() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { id } = useParams();

    const {
        register,
        control,
        setValue,
        reset,
        watch,
        handleSubmit,
        formState: { errors },
    } = useForm<NewEventFormData>({
        defaultValues: {
            name: '',
            date: '',
            location: '',
            status: 0,
            description: '',
            rules: [],
        },
    });

    const { fields: rules, append, remove } = useFieldArray({
        control,
        name: 'rules',
    });

    const { data: eventData, isLoading, isError } = useQuery({
        queryKey: ['event', id],
        enabled: !!id,
        queryFn: async () => {
            const response = await api.get(`/events/${id}`);
            return response.data;
        },
    });

    useEffect(() => {
        if (!eventData) return;

        const eventPayload = eventData?.event ?? eventData;
        const eventDate = eventPayload?.date ? new Date(eventPayload.date) : new Date();
        const eventMinutesOfDay = (eventDate.getHours() * 60) + eventDate.getMinutes();

        const rawRules = eventPayload?.checkin_rules ?? eventPayload?.checkin_rules_attributes ?? [];

        const mappedRules: RuleForm[] = Array.isArray(rawRules)
            ? rawRules.map((rule: any) => ({
                name: String(rule?.name ?? ''),
                required: Boolean(rule?.is_mandatory ?? rule?.required ?? true),
                startTime: minutesToTime(eventMinutesOfDay + Number(rule?.start_minutes ?? -30)),
                endTime: minutesToTime(eventMinutesOfDay + Number(rule?.end_minutes ?? 30)),
            }))
            : [];

        reset({
            name: String(eventPayload?.name ?? ''),
            date: eventPayload?.date ? new Date(eventPayload.date).toISOString().slice(0, 16) : '',
            location: String(eventPayload?.location ?? ''),
            status: normalizeStatus(eventPayload?.status),
            description: String(eventPayload?.description ?? ''),
            rules: mappedRules,
        });
    }, [eventData, reset]);

    const addRule = () => append(createEmptyRule());

    const setRuleRequired = (index: number, value: boolean) => {
        setValue(`rules.${index}.required`, value, { shouldDirty: true, shouldValidate: true });
    };

    const status = watch('status');

    const { mutate: updateEvent, isPending } = useMutation({
        mutationFn: async (formData: NewEventFormData) => {
            const eventDate = new Date(formData.date);
            const eventMinutesOfDay = (eventDate.getHours() * 60) + eventDate.getMinutes();

            const payload = {
                event: {
                    name: formData.name.trim(),
                    description: formData.description.trim(),
                    date: new Date(formData.date).toISOString(),
                    location: formData.location.trim(),
                    status: formData.status,
                    checkin_rules_attributes: formData.rules
                        .filter(rule => rule.name.trim())
                        .map(rule => ({
                            name: rule.name.trim(),
                            is_mandatory: rule.required,
                            is_active: true,
                            start_minutes: toMinutesOfDay(rule.startTime) - eventMinutesOfDay,
                            end_minutes: toMinutesOfDay(rule.endTime) - eventMinutesOfDay,
                        })),
                },
            };

            await api.put(`/events/${id}`, payload);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['events'] });
            await queryClient.invalidateQueries({ queryKey: ['event', id] });
            toast.success('Evento atualizado com sucesso!');
            navigate('/eventos');
        },
        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });

    const onValidSubmit = (formData: NewEventFormData) => {
        const invalidTimeRange = formData.rules.find(rule => {
            if (!rule.name.trim()) return false;
            return toMinutesOfDay(rule.endTime) <= toMinutesOfDay(rule.startTime);
        });

        if (invalidTimeRange) {
            toast.error('O horário final de cada regra deve ser maior que o horário inicial.');
            return;
        }

        updateEvent(formData);
    };

    const onInvalidSubmit = () => {
        const firstError = errors.name?.message
            || errors.date?.message
            || errors.location?.message
            || 'Preencha os campos obrigatórios do formulário.';

        toast.error(String(firstError));
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <CalendarClock className="h-28 w-28" />
                <p className="mt-3 text-2xl">Carregando evento...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-destructive">
                <CalendarClock className="h-28 w-28" />
                <p className="mt-3 text-2xl">Erro ao carregar evento.</p>
            </div>
        );
    }

    return (
        <form className="space-y-6 max-w-4xl mx-auto" onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)}>
            <div className="flex items-center gap-3">
                <Button type="button" variant="ghost" size="icon" onClick={() => navigate('/eventos')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">Atualizar Evento</h1>
                    <p className="text-muted-foreground text-sm">Edite os dados do evento e ajuste as regras de check-in</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Informações do Evento
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nome do Evento</Label>
                            <Input
                                placeholder="Ex: Conferência de Tecnologia 2026"
                                {...register('name', { required: 'O nome do evento é obrigatório.' })}
                            />
                            {errors.name?.message && <p className="text-xs text-destructive">{errors.name.message}</p>}
                        </div>
                        <div className="space-y-1.5 sm:w-64">
                            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Data e Hora</Label>
                            <Input type="datetime-local" {...register('date', { required: 'A data do evento é obrigatória.' })} />
                            {errors.date?.message && <p className="text-xs text-destructive">{errors.date.message}</p>}
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Localização</Label>
                            <Input placeholder="Ex: São Paulo, SP" {...register('location', { required: 'A localização é obrigatória.' })} />
                            {errors.location?.message && <p className="text-xs text-destructive">{errors.location.message}</p>}
                        </div>
                        <div className="space-y-1.5 sm:w-64">
                            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</Label>
                            <Select value={String(status)} onValueChange={v => setValue('status', Number(v) as Event['status'], { shouldDirty: true })}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0">Ativo</SelectItem>
                                    <SelectItem value="1">Encerrado</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Descrição</Label>
                        <Textarea placeholder="Descreva os detalhes do evento..." rows={4} {...register('description')} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <CheckCircle className="h-5 w-5" />
                        Regras de Check-in
                    </CardTitle>
                    <Button type="button" size="sm" onClick={addRule} className="gap-1.5">
                        <Plus className="h-4 w-4" /> Adicionar Regra
                    </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                    {rules.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-6">
                            Nenhuma regra adicionada. Clique em "Adicionar Regra" para começar.
                        </p>
                    ) : (
                        rules.map((rule, index) => (
                            <CheckinRulesCard
                                key={rule.id}
                                rule={rule}
                                index={index}
                                register={register}
                                control={control}
                                errors={errors}
                                removeRule={remove}
                                setRuleRequired={setRuleRequired}
                            />
                        ))
                    )}
                </CardContent>
            </Card>

            <div className="flex justify-end gap-3 pb-6">
                <Button type="button" variant="outline" onClick={() => navigate('/eventos')}>Cancelar</Button>
                <Button type="submit" disabled={isPending}>{isPending ? 'Atualizando...' : 'Salvar alterações'}</Button>
            </div>
        </form>
    );
}
