import { Loader2, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { BROKER_URL, type ConnectionStatus } from '../hooks/useSmartHomeMqtt';

interface ConnectionBannerProps {
  status: ConnectionStatus;
  errorDetail: string | null;
  onReconnect: () => void;
}

export function ConnectionBanner({ status, errorDetail, onReconnect }: ConnectionBannerProps) {
  const config = {
    connecting: {
      container: 'bg-amber-50 border-amber-200 text-amber-900',
      iconColor: 'text-amber-600',
      label: 'Menghubungkan',
      subtext: 'Membuka koneksi WebSocket ke broker MQTT...',
    },
    connected: {
      container: 'bg-emerald-50 border-emerald-200 text-emerald-950',
      iconColor: 'text-emerald-700',
      label: 'Terhubung',
      subtext: 'Sinkronisasi real-time aktif',
    },
    error: {
      container: 'bg-red-50 border-red-200 text-red-950',
      iconColor: 'text-red-700',
      label: 'Terputus / Error',
      subtext: errorDetail || 'Mencoba menghubungkan ulang otomatis setiap 3 detik...',
    },
  }[status];

  return (
    <section
      aria-live="polite"
      className={`w-full rounded-xl border px-4 py-3.5 transition-colors duration-150 ${config.container}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <div className={`mt-0.5 shrink-0 ${config.iconColor}`} aria-hidden="true">
            {status === 'connecting' && <Loader2 className="h-5 w-5 animate-spin" />}
            {status === 'connected' && <Wifi className="h-5 w-5" />}
            {status === 'error' && <WifiOff className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-sm font-semibold">Status Broker: {config.label}</span>
              <span aria-hidden="true" className="text-xs opacity-40">
                ·
              </span>
              <span className="font-mono text-xs opacity-75 truncate">{BROKER_URL}</span>
            </div>
            <p className="mt-0.5 text-xs opacity-80 leading-relaxed">{config.subtext}</p>
          </div>
        </div>

        {status === 'error' && (
          <button
            type="button"
            onClick={onReconnect}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-800 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Hubungkan Ulang
          </button>
        )}
      </div>
    </section>
  );
}
