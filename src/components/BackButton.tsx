import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BackButtonProps {
    to?: string;
    onClick?: () => void;
}

export default function BackButton({ to, onClick }: BackButtonProps) {
    const navigate = useNavigate();

    const handleClick = () => {
        if (onClick) return onClick();
        if (to) return navigate(to);
        navigate(-1);
    };

    return (
        <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-9 w-9 shrink-0 rounded-full border-border/60 hover:bg-accent/80 transition-colors"
            onClick={handleClick}
        >
            <ArrowLeft className="h-4 w-4" />
        </Button>
    );
}
