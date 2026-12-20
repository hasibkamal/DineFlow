import { Camera } from 'lucide-react';
import { useRef } from 'react';
import type { ChangeEvent } from 'react';

import { ImageWithFallback } from '../ImageWithFallback';

interface ProfileHeaderProps {
    name: string;
    email: string;
    avatar: string;
    onFileSelect: (file: File) => void;
}

export function ProfileHeader({
    name,
    email,
    avatar,
    onFileSelect,
}: ProfileHeaderProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        onFileSelect(file);

        // Reset so selecting the same file again still fires onChange.
        event.target.value = '';
    };

    return (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
                <div className="relative h-24 w-24 shrink-0">
                    <div className="h-full w-full overflow-hidden rounded-full border-2 border-primary/20 bg-muted">
                        <ImageWithFallback
                            src={avatar}
                            alt={name}
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="absolute right-0 bottom-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                        aria-label="Change photo"
                    >
                        <Camera className="h-3.5 w-3.5" />
                    </button>
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                    <h3 className="text-lg leading-none font-semibold text-primary sm:text-xl">
                        {name}
                    </h3>
                    <p className="mt-2.5 text-sm text-muted-foreground">
                        {email}
                    </p>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                        JPG, GIF or PNG. Max size of 5MB.
                    </p>
                </div>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
            />
        </div>
    );
}
