import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { CheckinRulesCardProps } from '@/interfaces';
import { Trash2 } from 'lucide-react';
import { useWatch } from 'react-hook-form';

export default function CheckinRulesCard({
    rule: _rule,
    index,
    register,
    control,
    errors,
    removeRule,
    setRuleRequired,
}: CheckinRulesCardProps) {
    const ruleErrors = errors.rules as Array<
        {
            name?: { message?: string };
            startTime?: { message?: string };
            endTime?: { message?: string };
        }
    > | undefined;

    const required = useWatch({ control, name: `rules.${index}.required` });

    return (
        <div className="rounded-lg border bg-muted/30 p-4">
            <div className="grid gap-4 items-end grid-cols-1 sm:grid-cols-[1fr_140px_140px_auto_auto]">
                <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nome da Regra</Label>
                    <Input
                        placeholder="Ex: QR Code, Documento..."
                        {...register(`rules.${index}.name`, { required: 'O nome da regra é obrigatório.' })}
                    />
                    {ruleErrors?.[index]?.name?.message && (
                        <p className="text-xs text-destructive">{ruleErrors[index].name?.message}</p>
                    )}
                </div>
                <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Liberar</Label>
                    <Input type="time" {...register(`rules.${index}.startTime`, { required: 'O horário inicial é obrigatório.' })} />
                    {ruleErrors?.[index]?.startTime?.message && (
                        <p className="text-xs text-destructive">{ruleErrors[index].startTime?.message}</p>
                    )}
                </div>
                <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Encerrar</Label>
                    <Input type="time" {...register(`rules.${index}.endTime`, { required: 'O horário final é obrigatório.' })} />
                    {ruleErrors?.[index]?.endTime?.message && (
                        <p className="text-xs text-destructive">{ruleErrors[index].endTime?.message}</p>
                    )}
                </div>
                <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Obrigatoriedade</Label>
                    <div className="flex items-center gap-2 h-10">
                        <Switch checked={required} onCheckedChange={v => setRuleRequired(index, v)} />
                        <span className="text-sm">{required ? 'Obrigatório' : 'Opcional'}</span>
                    </div>
                </div>
                <div className="flex items-end">
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:text-destructive" onClick={() => removeRule(index)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
