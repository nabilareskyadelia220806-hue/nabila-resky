import { useEffect, useRef, useState } from 'react';
import { Gauge, Send } from 'lucide-react';

interface TemperatureSimulatorCardProps {
  topic: string;
  currentTemperature: number | null;
  isConnected: boolean;
  onPublishTemperature: (value: string) => boolean;
}

const MIN_TEMP = 15;
const MAX_TEMP = 45;
const STEP_TEMP = 0.1;

export function TemperatureSimulatorCard({
  topic,
  currentTemperature,
  isConnected,
  onPublishTemperature,
}: TemperatureSimulatorCardProps) {
  const [sliderValue, setSliderValue] = useState<number>(28.5);
  const [lastSentValue, setLastSentValue] = useState<string | null>(null);
  const [autoPublish, setAutoPublish] = useState<boolean>(true);
  const debounceRef = useRef<number | null>(null);
  const hasSyncedInitialRef = useRef<boolean>(false);

  useEffect(() => {
    if (
      !hasSyncedInitialRef.current &&
      currentTemperature !== null &&
      currentTemperature >= MIN_TEMP &&
      currentTemperature <= MAX_TEMP
    ) {
      setSliderValue(Number(currentTemperature.toFixed(1)));
      hasSyncedInitialRef.current = true;
    }
  }, [currentTemperature]);

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const formattedValue = sliderValue.toFixed(1);

  const publishNow = (val: number) => {
    const formatted = val.toFixed(1);
    const sent = onPublishTemperature(formatted);
    if (sent) {
      setLastSentValue(formatted);
    }
  };

  const handleSliderChange = (nextVal: number) => {
    setSliderValue(nextVal);
    if (!autoPublish || !isConnected) return;

    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      publishNow(nextVal);
    }, 180);
  };

  return (
    <section
      aria-labelledby="simulasi-suhu-heading"
      className="w-full rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700"
            aria-hidden="true"
          >
            <Gauge className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 id="simulasi-suhu-heading" className="text-base font-semibold text-slate-900">
              Simulasi Sensor Suhu
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Geser slider untuk mensimulasikan pengiriman suhu ruangan ke broker
            </p>
          </div>
        </div>

        <div className="flex items-baseline gap-1.5 self-start sm:self-center shrink-0">
          <span
            className="font-mono text-2xl font-semibold text-slate-950 tabular-nums"
            data-testid="simulator-slider-value"
          >
            {formattedValue}
          </span>
          <span className="font-mono text-sm font-medium text-slate-500">°C</span>
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="temperature-simulator-slider" className="sr-only">
          Slider Simulasi Suhu Ruangan (°C)
        </label>
        <input
          id="temperature-simulator-slider"
          type="range"
          min={MIN_TEMP}
          max={MAX_TEMP}
          step={STEP_TEMP}
          value={sliderValue}
          disabled={!isConnected}
          onChange={(e) => handleSliderChange(parseFloat(e.target.value))}
          className="h-8 w-full cursor-pointer accent-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
        />
        <div className="mt-1 flex items-center justify-between font-mono text-xs text-slate-500 tabular-nums">
          <span>{MIN_TEMP.toFixed(1)} °C</span>
          <span>30.0 °C</span>
          <span>{MAX_TEMP.toFixed(1)} °C</span>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-600">
          <label className="inline-flex min-h-[36px] items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoPublish}
              onChange={(e) => setAutoPublish(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
            />
            <span>Kirim otomatis saat digeser</span>
          </label>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono text-slate-500 break-all">{topic}</span>
          {lastSentValue !== null && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="tabular-nums text-emerald-700 font-medium">
                Terkirim: {lastSentValue} °C
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          disabled={!isConnected}
          onClick={() => publishNow(sliderValue)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Kirim Suhu
        </button>
      </div>
    </section>
  );
}
