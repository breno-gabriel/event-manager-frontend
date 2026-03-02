import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Event } from '@/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays, MapPin, MoreVertical, Pencil, Settings, Trash2 } from 'lucide-react';

interface EventCardProps {
    event: Event;
    onEdit?: (event: Event) => void;
    onDelete?: (eventId: string) => void;
    onMore?: (event: Event) => void;
    onRules?: (event: Event) => void;
    onDetails?: (event: Event) => void;
}

const statusLabel: Record<Event['status'], string> = {
    active: 'Ativo',
    closed: 'Encerrado',
    canceled: 'Cancelado',
};

export default function EventCard({
    event,
    onEdit,
    onDelete,
    onMore,
    onRules,
    onDetails,
}: EventCardProps) {
    return (
        <div className="glass-card rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
                <Badge variant={event.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                    {statusLabel[event.status]}
                </Badge>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit?.(event)}>
                        <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => onDelete?.(event.id)}
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                </div>
            </div>

            <h3 className="text-base font-bold leading-tight">{event.name}</h3>

            <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    <span>{format(new Date(event.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 shrink-0" />
                    <span>{event.location}</span>
                </div>
            </div>

            <div className="flex gap-2 pt-1">
                <Button variant="outline" size="sm" className="flex-1 gap-1.5" onClick={() => onRules?.(event)}>
                    <Settings className="h-3.5 w-3.5" /> Regras
                </Button>
                <Button size="sm" className="flex-1" onClick={() => onDetails?.(event)}>
                    Detalhes
                </Button>
            </div>
        </div>
    );
}
