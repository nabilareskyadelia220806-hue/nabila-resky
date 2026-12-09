import { Lightbulb, Loader2 } from 'lucide-react';
import type { LampId, LampState } from '../hooks/useSmartHomeMqtt';

interface LampControlCardProps {
  lampId: LampId;
  title: string;
  topic: string;
  state: LampState;
  updatedAt: Date | null;
  pendingCommand: 'ON' | 'OFF' | null;
  isConnected: boolean;
  onCommand: (lamp: LampId, command: 'ON' | 'OFF') => void;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function LampControlCard({
  lampId,
  title,
  topic,
  state,
  updatedAt,
  pendingCommand,
  isConnected,
  onCommand,
}: LampControlCardProps) {
  const isOn = state === 'ON';
  const isOff = state === 'OFF';

  return (
    <section
      aria-labelledby={`${lampId}-heading`}
      className="w-full rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4 min-w-0">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 ${
              isOn
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-50 text-slate-500'
            }`}
            aria-hidden="true"
          >
            <Lightbulb className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h2 id={`${lampId}-heading`} className="text-base font-semibold text-slate-900">
                {title}
              </h2>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              {isOn && (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
                  Status: ON
                </span>
              )}
              {isOff && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600">
                  <span className="h-2 w-2 rounded-full bg-slate-400" aria-hidden="true" />
                  Status: OFF
                </span>
              )}
              {state === null && (
                <span className="text-sm text-slate-500">Menunggu status broker...</span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="font-mono text-slate-600 break-all">{topic}</span>
              {updatedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Diperbarui {formatTime(updatedAt)}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0" role="group" aria-label={`Kontrol ${title}`}>
          <button
            type="button"
            disabled={!isConnected}
            aria-pressed={isOn}
            onClick={() => onCommand(lampId, 'ON')}
            className={`inline-flex min-h-[44px] min-w-[80px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border px-5 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
              isOn
                ? 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            {pendingCommand === 'ON' && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            ON
          </button>

          <button
            type="button"
            disabled={!isConnected}
            aria-pressed={isOff}
            onClick={() => onCommand(lampId, 'OFF')}
            className={`inline-flex min-h-[44px] min-w-[80px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border px-5 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
              isOff
                ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            {pendingCommand === 'OFF' && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            OFF
          </button>
        </div>
      </div>
    </section>
  );
}
