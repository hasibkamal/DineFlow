import clsx from 'clsx';

import type { TablesApp } from '../../composables/tables/useTablesPage';
import { Icon } from '../Icon';

export function NoteDialog({ app }: { app: TablesApp }) {
    const { t, noteBox } = app;

    if (!noteBox) {
        return null;
    }

    return (
        <div
            className="over"
            onClick={(e) =>
                e.target === e.currentTarget && app.setNoteBox(null)
            }
        >
            <div
                className="dialog"
                role="dialog"
                aria-modal="true"
                tabIndex={-1}
                aria-label={t('noteFor')}
            >
                <header>
                    <div>
                        <h2>{t('noteFor')}</h2>
                        <p>{app.nm(noteBox.item)}</p>
                    </div>
                    <button
                        type="button"
                        className="iconbtn"
                        aria-label={t('close')}
                        onClick={() => app.setNoteBox(null)}
                    >
                        <Icon n="x" />
                    </button>
                </header>
                <div className="chips">
                    {app.noteChoices.map((n) => (
                        <button
                            key={n.id}
                            type="button"
                            className={clsx('chip', {
                                on: noteBox.notes.includes(n.id),
                            })}
                            aria-pressed={noteBox.notes.includes(n.id)}
                            onClick={() => app.toggleNote(n.id)}
                        >
                            {n[app.lang]}
                        </button>
                    ))}
                </div>
                <label htmlFor="memo">{t('memo')}</label>
                <input
                    id="memo"
                    maxLength={60}
                    value={noteBox.memo}
                    placeholder={t('memoPh')}
                    onChange={(e) =>
                        app.setNoteBox({ ...noteBox, memo: e.target.value })
                    }
                    onKeyDown={(e) => e.key === 'Enter' && app.saveNote()}
                />
                <button
                    type="button"
                    className="btn main wide"
                    onClick={app.saveNote}
                >
                    {t('save')}
                </button>
            </div>
        </div>
    );
}
