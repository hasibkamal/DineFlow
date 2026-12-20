import { useState } from 'react';
import type { ImgHTMLAttributes } from 'react';

import { cn } from '@/Core/Shared/utils/utils';

const FALLBACK_IMAGE = '/placeholder.png';

interface ImageWithFallbackProps extends ImgHTMLAttributes<HTMLImageElement> {
    src?: string;
    fallback?: string;
    alt?: string;
}

export function ImageWithFallback({
    src,
    fallback = FALLBACK_IMAGE,
    alt = 'image',
    className,
    ...props
}: ImageWithFallbackProps) {
    const [imgSrc, setImgSrc] = useState<string>(src || fallback);
    const [trackedSrc, setTrackedSrc] = useState<string | undefined>(src);

    // Reset to the incoming src when it changes, using React's recommended
    // "adjust state during render" pattern instead of an effect.
    if (src !== trackedSrc) {
        setTrackedSrc(src);
        setImgSrc(src || fallback);
    }

    return (
        <img
            src={imgSrc}
            onError={() => setImgSrc(fallback)}
            alt={alt}
            {...props}
            className={cn(
                'h-full w-full transform object-cover transition duration-150 ease-linear group-hover:scale-105',
                className,
            )}
        />
    );
}
