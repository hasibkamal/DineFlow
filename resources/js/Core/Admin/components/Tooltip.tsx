import { Tooltip as ReactTooltip } from 'react-tooltip';

/**
 * Global tooltip renderer ported from the legacy app
 * (app/src/components/template/Tooltip.tsx) — mount once; any element with
 * `data-tooltip` + `data-tooltip-content` anywhere in the tree gets a tooltip.
 */
export function Tooltip() {
    return (
        <ReactTooltip
            anchorSelect="[data-tooltip]"
            opacity={1}
            style={{
                padding: '0.3rem 0.75rem',
                borderRadius: '0.5rem',
                zIndex: 1000,
            }}
        />
    );
}
