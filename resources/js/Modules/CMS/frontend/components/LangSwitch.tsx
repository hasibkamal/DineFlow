import type { Lang } from '../composables/i18n';
import { LANGS } from '../composables/i18n';

interface LangSwitchProps {
    value: Lang;
    onChange: (lang: Lang) => void;
}

export function LangSwitch({ value, onChange }: LangSwitchProps) {
    return (
        <div className="seg" role="group" aria-label="Language / 言語">
            {LANGS.map((l) => (
                <button
                    key={l.id}
                    type="button"
                    className={value === l.id ? 'on' : undefined}
                    aria-pressed={value === l.id}
                    lang={l.id}
                    onClick={() => onChange(l.id)}
                >
                    {l.label}
                </button>
            ))}
        </div>
    );
}
