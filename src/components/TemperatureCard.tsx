import { AlertTriangle, Thermometer } from 'lucide-react';

interface TemperatureCardProps {
  temperature: number | null;
  topic: string;
  updatedAt: Date | null;
  invalidPayload: string | null;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function TemperatureCard({
  temperature,
  topic,
  updatedAt,
  invalidPayload,
}: TemperatureCardProps) {
  const formattedTemperature = temperature !== null ? temperature.toFixed(1) : '--';

  return (
    <section
      aria-labelledby="suhu-heading"
      className="w-full rounded-xl border border-slate-200 bg-white p-6 sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="suhu-heading" className="text-base font-semibold text-slate-900">
            Monitoring Suhu Ruangan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pembacaan sensor lingkungan secara langsung melalui MQTT
          </p>
        </div>
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700"
          aria-hidden="true"
        >
          <Thermometer className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-6 flex items-baseline gap-2.5">
        <span
          className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 tabular-nums"
          data-testid="temperature-value"
        >
          {formattedTemperature}
        </span>
        <span className="font-mono text-2xl sm:text-3xl font-medium text-slate-500">°C</span>
      </div>

      {invalidPayload !== null && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            Data sensor terakhir tidak valid (<code className="font-mono">{invalidPayload}</code>).
            {temperature !== null
              ? ' Menampilkan pembacaan valid terakhir.'
              : ' Menunggu nilai numerik yang valid.'}
          </span>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <span className="font-mono text-slate-600 break-all">Topik: {topic}</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">
          {updatedAt ? `Terakhir diperbarui: ${formatTime(updatedAt)}` : 'Menunggu data sensor'}
        </span>
      </div>
    </section>
  );
}
