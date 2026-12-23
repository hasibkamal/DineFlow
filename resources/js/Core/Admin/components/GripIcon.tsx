/** Six dots: the handle an item is dragged by. */
export function GripIcon({ className = 'size-5' }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            className={className}
        >
            {[6, 10, 14].flatMap((y) =>
                [7.5, 12.5].map((x) => (
                    <circle key={`${x}-${y}`} cx={x} cy={y} r={1.5} />
                )),
            )}
        </svg>
    );
}
