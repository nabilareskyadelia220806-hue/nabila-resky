import { useState } from 'react';
import { Cpu } from 'lucide-react';

const HARDWARE_IMAGE_SRC = '/src/assets/images/smart_home_nodemcu_hardware_1796798600166.jpg';

export function HardwareIllustrationCard() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      aria-labelledby="hardware-illustration-heading"
      className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <div className="p-5 sm:p-6 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="hardware-illustration-heading" className="text-base font-semibold text-slate-900">
              Ilustrasi Rangkaian Perangkat Keras
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Visualisasi rangkaian NodeMCU ESP8266, sensor suhu, modul relay, dan dua lampu
            </p>
          </div>
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700"
            aria-hidden="true"
          >
            <Cpu className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="px-5 sm:px-6">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          {!imageError ? (
            <img
              src={HARDWARE_IMAGE_SRC}
              alt="Ilustrasi realistik perangkat Smart Home menggunakan NodeMCU ESP8266 di atas breadboard yang terhubung ke sensor suhu DHT11, modul relay 2-kanal, dan dua bohlam lampu"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center text-slate-600">
              <Cpu className="h-8 w-8 text-slate-500" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-800">
                Rangkaian Perangkat Smart Home NodeMCU
              </p>
              <p className="text-xs text-slate-500">
                NodeMCU ESP8266 · Sensor Suhu DHT11 · Relay 2-Kanal · Lampu 1 &amp; Lampu 2
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 px-5 pb-5 sm:px-6 sm:pb-6 text-xs text-slate-500">
        <span className="font-medium text-slate-700">NodeMCU ESP8266</span>
        <span aria-hidden="true">·</span>
        <span>Sensor DHT11 / DHT22</span>
        <span aria-hidden="true">·</span>
        <span>Relay 2-Kanal</span>
        <span aria-hidden="true">·</span>
        <span>Lampu 1 &amp; Lampu 2</span>
      </div>
    </section>
  );
}
