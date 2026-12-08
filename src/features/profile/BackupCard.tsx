import { AlertCircle, CheckCircle2, Download, FileJson, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { Card } from '@/components/Card';
import { Sheet } from '@/components/Sheet';
import { useAppStore } from '@/features/store/useAppStore';
import { formatDateKey } from '@/lib/dates';
import { exportBackup, parseBackup } from '@/lib/validateBackup';
import type { AppState } from '@/types';
import { SCHEMA_VERSION } from '@/features/store/initialState';

type Status = { kind: 'ok' | 'error'; text: string } | null;

function snapshot(state: ReturnType<typeof useAppStore.getState>): AppState {
  return {
    schemaVersion: state.schemaVersion,
    profile: state.profile,
    program: state.program,
    sessions: state.sessions,
    bodyWeights: state.bodyWeights,
    settings: state.settings,
    exerciseWeights: state.exerciseWeights,
  };
}

export function BackupCard() {
  const state = useAppStore();
  const importBackup = useAppStore((store) => store.importBackup);
  const [status, setStatus] = useState<Status>(null);
  const [textOpen, setTextOpen] = useState(false);
  const [text, setText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const download = () => {
    const backup = exportBackup(snapshot(state));
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `start-backup-${formatDateKey(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus({ kind: 'ok', text: 'Резервная копия скачана' });
  };

  const applyJson = (json: string) => {
    const result = parseBackup(json);
    if (!result.ok) {
      setStatus({ kind: 'error', text: result.error });
      return;
    }
    importBackup(result.data);
    setStatus({ kind: 'ok', text: 'Данные восстановлены из резервной копии' });
    setText('');
    setTextOpen(false);
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      applyJson(String(reader.result ?? ''));
    };
    reader.onerror = () => {
      setStatus({ kind: 'error', text: 'Не удалось прочитать файл' });
    };
    reader.readAsText(file);
  };

  return (
    <Card className="p-5">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-xl bg-cyan/10 text-cyan">
          <FileJson size={17} />
        </span>
        <div>
          <h2 className="font-display text-base font-bold">Данные</h2>
          <p className="text-[11px] text-muted">Резервная копия и восстановление</p>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted">
        Прогресс хранится только в этом браузере. Если очистить данные сайта, он исчезнет — поэтому
        делай копию, особенно перед сменой телефона.
      </p>

      <div className="mt-4 grid gap-2">
        <button
          type="button"
          onClick={download}
          className="tap flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-line bg-white/4 px-4 text-sm font-semibold transition hover:border-cyan/40"
        >
          <span className="inline-flex items-center gap-2">
            <Download size={16} className="text-cyan" />
            Скачать копию
          </span>
          <span className="text-[11px] font-normal text-muted">JSON</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="tap flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-line bg-white/4 px-4 text-sm font-semibold transition hover:border-cyan/40"
        >
          <span className="inline-flex items-center gap-2">
            <Upload size={16} className="text-cyan" />
            Импортировать файл
          </span>
          <span className="text-[11px] font-normal text-muted">.json</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={onFile}
          className="sr-only"
          aria-label="Файл резервной копии"
        />

        <button
          type="button"
          onClick={() => setTextOpen(true)}
          className="tap min-h-11 rounded-2xl text-xs font-semibold text-muted transition hover:text-ink"
        >
          Вставить JSON вручную
        </button>
      </div>

      {status ? (
        <p
          role={status.kind === 'error' ? 'alert' : 'status'}
          className={`mt-3 flex items-start gap-2 rounded-2xl px-3 py-2.5 text-xs leading-relaxed ${
            status.kind === 'error'
              ? 'bg-danger/10 text-danger'
              : 'bg-success/10 text-success'
          }`}
        >
          {status.kind === 'error' ? (
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
          ) : (
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
          )}
          {status.text}
        </p>
      ) : null}

      <Sheet open={textOpen} onClose={() => setTextOpen(false)} title="Импорт JSON">
        <p className="text-sm leading-relaxed text-muted">
          Вставь содержимое резервной копии. Текущие данные заменятся только при успешной проверке.
        </p>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={8}
          aria-label="JSON резервной копии"
          placeholder='{"app":"start", ...}'
          className="mt-3 w-full resize-none rounded-2xl border border-line bg-white/4 px-4 py-3 font-mono text-xs text-ink outline-none transition placeholder:text-muted/40 focus:border-cyan/60"
        />
        <button
          type="button"
          disabled={!text.trim()}
          onClick={() => applyJson(text)}
          className="tap mt-3 min-h-12 w-full rounded-2xl bg-accent-gradient text-sm font-semibold text-white disabled:opacity-40"
        >
          Импортировать
        </button>
      </Sheet>
    </Card>
  );
}

export const APP_SCHEMA_VERSION = SCHEMA_VERSION;
