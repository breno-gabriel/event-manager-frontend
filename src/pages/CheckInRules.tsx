import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Trash2, AlertTriangle, ShieldCheck, ArrowLeft, CalendarClock, Info } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type CheckinRule, type EventWithRules } from '@/types';
import CreateRuleForm from '@/components/CreateEventForms';
import EditRuleForm from '@/components/EditEventForms';

export default function CheckinRules() {

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const [createOpen, setCreateOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<CheckinRule | null>(null);

    const { data: eventData, isLoading, isError } = useQuery({
        queryKey: ['event-rules', id],
        queryFn: async () => {
            const response = await api.get<EventWithRules>(`/events/${id}`);
            return response.data;
        },
    });

    const eventRules = eventData?.checkin_rules ?? [];
    const eventDate = eventData?.date ? new Date(eventData.date) : new Date();
    const eventMinutesOfDay = (eventDate.getHours() * 60) + eventDate.getMinutes();

    const activeRules = eventRules.filter(r => r.is_active);
    const requiredRules = eventRules.filter(r => r.is_mandatory && r.is_active);

    const { mutate: toggleActive } = useMutation({
        mutationFn: async (payload: { ruleId: string; active: boolean }) => {
            await api.patch(`/events/${id}`, {
                event: {
                    checkin_rules_attributes: [{
                        id: payload?.ruleId,
                        is_active: payload.active,
                    }],
                },
            });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['event-rules', id] });
            toast.success('Regra atualizada!');
        },
        onError: () => {
            toast.error('Não foi possível atualizar a regra.');
        },
    });

    const { mutate: deleteRule } = useMutation({
        mutationFn: async (ruleId: string) => {
            await api.patch(`/events/${id}`, {
                event: {
                    checkin_rules_attributes: [{
                        id: ruleId,
                        _destroy: true,
                    }],
                },
            });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['event-rules', id] });
            toast.success('Regra removida.');
        },
        onError: () => {
            toast.error('Não foi possível remover a regra.');
        },
    });

    // Validations
    const validationErrors = useMemo(() => {
        const errors: string[] = [];
        if (activeRules.length === 0 && eventRules.length > 0) {
            errors.push('Deve existir ao menos 1 regra ativa.');
        }
        // Check time window conflicts between required rules
        for (let i = 0; i < requiredRules.length; i++) {
            for (let j = i + 1; j < requiredRules.length; j++) {
                const a = requiredRules[i];
                const b = requiredRules[j];
                const aStart = a.start_minutes;
                const aEnd = a.end_minutes;
                const bStart = b.start_minutes;
                const bEnd = b.end_minutes;

                if (aEnd < bStart || bEnd < aStart) {
                    errors.push(`Conflito de janela: "${a.name}" e "${b.name}" não possuem sobreposição de horário.`);
                }
            }
        }
        return errors;
    }, [activeRules, requiredRules, eventRules]);

    const handleToggleActive = (rule: CheckinRule) => {
        if (rule.is_active && activeRules.length <= 1) {
            toast.error('Deve existir ao menos 1 regra ativa.');
            return;
        }

        toggleActive({ ruleId: rule.id, active: !rule.is_active });
    };

    const handleDelete = (id: string) => {
        const rule = eventRules.find(r => r.id === id);
        if (rule?.is_active && activeRules.length <= 1) {
            toast.error('Não é possível remover a última regra ativa.');
            return;
        }

        deleteRule(id);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <CalendarClock className="h-28 w-28" />
                <p className="mt-3 text-2xl">Carregando regras...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-destructive">
                <CalendarClock className="h-28 w-28" />
                <p className="mt-3 text-2xl">Erro ao carregar regras do evento.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={() => navigate('/eventos')}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Regras de Check-in</h1>
                        <p className="text-muted-foreground">{eventData?.name}</p>
                        {eventData?.date && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <CalendarClock className="h-3 w-3" />
                                {new Date(eventData.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                                {' às '}
                                {new Date(eventData.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        )}
                    </div>
                </div>

                <Button onClick={() => setCreateOpen(true)} disabled={!id}>
                    <Plus className="h-4 w-4 mr-2" /> Nova Regra
                </Button>
            </div>

            {/* Info about time windows */}
            <div className="flex items-start gap-3 rounded-lg bg-yellow-500/10 p-3 text-sm dark:text-blue-400">
                <Info className="h-4 w-4 mt-0.5 shrink-0" />
                <p>
                    A <strong>janela de check-in</strong> determina o período em que o participante poderá realizar o check-in no evento.
                    Quando houver mais de uma regra obrigatória, suas janelas devem se sobrepor — ou seja, é necessário que exista ao menos um intervalo de tempo em comum entre elas.
                </p>
            </div>

            {/* Validation Alerts */}
            {validationErrors.length > 0 && (
                <div className="space-y-2">
                    {validationErrors.map((err, i) => (
                        <div key={i} className="flex items-start gap-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                            {err}
                        </div>
                    ))}
                </div>
            )}

            {validationErrors.length === 0 && eventRules.length > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-green-500/10 p-3 text-sm text-green-600 dark:text-green-400">
                    <ShieldCheck className="h-4 w-4" />
                    Todas as regras estão válidas.
                </div>
            )}

            {eventRules.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                    <p className="text-sm">Nenhuma regra configurada para este evento.</p>
                    <Button variant="outline" className="mt-4" onClick={() => setCreateOpen(true)}>
                        <Plus className="h-4 w-4 mr-2" /> Adicionar Regra
                    </Button>
                </div>
            ) : (
                <div className="space-y-3">
                    {eventRules.map(rule => (
                        <div
                            key={rule.id}
                            className={`glass-card rounded-xl p-5 transition-opacity ${!rule.is_active ? 'opacity-50' : ''}`}
                        >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-semibold text-sm">{rule.name}</h3>
                                        <Badge variant={rule.is_mandatory ? 'default' : 'secondary'} className="text-xs">
                                            {rule.is_mandatory ? 'Obrigatório' : 'Opcional'}
                                        </Badge>
                                        {!rule.is_active && (
                                            <Badge variant="secondary" className="text-xs">Inativo</Badge>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Janela: {Math.abs(rule.start_minutes)}min antes — {Math.abs(rule.end_minutes)}min depois
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-2 mr-2">
                                        <Label className="text-xs text-muted-foreground">Ativo</Label>
                                        <Switch checked={rule.is_active} onCheckedChange={() => handleToggleActive(rule)} />
                                    </div>
                                    <Button variant="ghost" size="sm" onClick={() => setEditingRule(rule)}>
                                        <Pencil className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(rule.id)}>
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <CreateRuleForm
                eventId={id!}
                eventMinutesOfDay={eventMinutesOfDay}
                open={createOpen}
                onOpenChange={setCreateOpen}
            />

            <EditRuleForm
                eventId={id!}
                eventMinutesOfDay={eventMinutesOfDay}
                rule={editingRule}
                open={!!editingRule}
                onOpenChange={open => { if (!open) setEditingRule(null); }}
            />
        </div>
    );
}
