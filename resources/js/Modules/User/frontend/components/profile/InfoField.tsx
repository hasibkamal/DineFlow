interface InfoFieldProps {
    label: string;
    value: string;
}

export function InfoField({ label, value }: InfoFieldProps) {
    return (
        <div className="min-w-0">
            <p className="mb-1.5 text-sm text-muted-foreground">{label}</p>
            <p className="truncate text-sm font-medium text-foreground">
                {value}
            </p>
        </div>
    );
}
