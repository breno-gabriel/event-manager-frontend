import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Event } from '@/interfaces';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Eye, Pencil, Settings, Trash2 } from 'lucide-react';

interface EventTableProps {
    events: Event[];
    onEdit?: (event: Event) => void;
    onDelete?: (event: Event) => void;
    onRules?: (event: Event) => void;
    onDetails?: (event: Event) => void;
}

export default function EventTable({ events, onEdit, onDelete, onRules, onDetails }: EventTableProps) {
    return (
        <div className="rounded-xl border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Local</TableHead>
                        <TableHead>Data</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {events.map(event => (
                        <TableRow key={event.id}>
                            <TableCell className="font-medium">{event.name}</TableCell>
                            <TableCell className="text-muted-foreground">{event.location}</TableCell>
                            <TableCell className="text-muted-foreground">{format(new Date(event.date), 'dd MMM yyyy, HH:mm', { locale: ptBR })}</TableCell>
                            <TableCell>
                                <Badge variant={event.status === 0 ? 'default' : 'secondary'} className="text-xs">
                                    {event.status === 0 ? 'Ativo' : 'Encerrado'}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex gap-1 justify-end">
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDetails?.(event)}><Eye className="h-4 w-4" /></Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onRules?.(event)}><Settings className="h-4 w-4" /></Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit?.(event)}><Pencil className="h-4 w-4" /></Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => onDelete?.(event)}><Trash2 className="h-4 w-4" /></Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
