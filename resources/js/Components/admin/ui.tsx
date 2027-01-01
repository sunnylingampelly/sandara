import type { ReactNode } from 'react';
import { Button } from '@/Components/ui/Button';
import { Badge } from '@/Components/ui/Misc';
import { Sheet } from '@/Components/ui/Sheet';

export function AdminHeader({ title, description, actions, back }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; back?: ReactNode }) {
    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                {back}
                <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
                {description && <p className="mt-1 text-muted">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}

const statusTones: Record<string, 'green' | 'gold' | 'gray' | 'red' | 'blue'> = {
    new: 'gold',
    in_progress: 'blue',
    quoted: 'green',
    won: 'green',
    closed: 'gray',
    spam: 'red',
    published: 'green',
    draft: 'gray',
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
    return <Badge tone={statusTones[status] ?? 'gray'}>{label ?? status.replace(/_/g, ' ')}</Badge>;
}

export function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = 'Delete',
    onConfirm,
    onClose,
    processing,
}: {
    open: boolean;
    title: string;
    message: ReactNode;
    confirmLabel?: string;
    onConfirm: () => void;
    onClose: () => void;
    processing?: boolean;
}) {
    return (
        <Sheet
            open={open}
            onClose={onClose}
            title={title}
            footer={
                <div className="grid grid-cols-2 gap-2">
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={onConfirm} loading={processing}>
                        {confirmLabel}
                    </Button>
                </div>
            }
        >
            <p className="text-ink">{message}</p>
        </Sheet>
    );
}

/** Reads Laravel's XSRF cookie for JSON requests made with fetch. */
export function xsrfHeaders(): Record<string, string> {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...(match ? { 'X-XSRF-TOKEN': decodeURIComponent(match[1]) } : {}),
    };
}
