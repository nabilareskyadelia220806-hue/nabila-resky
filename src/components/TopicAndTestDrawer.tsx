import { type FormEvent, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Send, SlidersHorizontal } from 'lucide-react';
import { DEFAULT_TOPIC_PREFIX, type SmartHomeTopics } from '../hooks/useSmartHomeMqtt';

interface TopicAndTestDrawerProps {
  prefix: string;
  topics: SmartHomeTopics;
  isConnected: boolean;
  onUpdatePrefix: (nextPrefix: string) => void;
  onResetPrefix: () => void;
  onPublishTestTemperature: (value: string) => boolean;
}

export function TopicAndTestDrawer({
  prefix,
  topics,
  isConnected,
  onUpdatePrefix,
  onResetPrefix,
  onPublishTestTemperature,
}: TopicAndTestDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefixInput, setPrefixInput] = useState(prefix);
  const [testTempInput, setTestTempInput] = useState('28.5');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setPrefixInput(prefix);
  }, [prefix]);

  const handlePrefixSubmit = (e: FormEvent) => {
    e.preventDefault();
    onUpdatePrefix(prefixInput);
    setFeedback('Prefix topik diperbarui dan koneksi sedang disinkronkan.');
  };

  const handleReset = () => {
    onResetPrefix();
    setPrefixInput(DEFAULT_TOPIC_PREFIX);
    setFeedback(`Prefix dikembalikan ke default (${DEFAULT_TOPIC_PREFIX}).`);
  };

  const handleTestTempSubmit = (e: FormEvent) => {
    e.preventDefault();
    const sent = onPublishTestTemperature(testTempInput);
    if (sent) {
      setFeedback(`Payload "${testTempInput}" dikirim ke ${topics.suhu}.`);
    } else {
      setFeedback('Tidak dapat mengirim data uji saat broker belum terhubung.');
    }
  };

  return (
    <section className="w-full rounded-xl border border-slate-200 bg-white">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full min-h-[48px] items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer"
      >
        <span className="inline-flex items-center gap-2.5">
          <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
          Pengaturan Prefix Topik &amp; Simulasi Sensor
        </span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-slate-100 px-5 py-5 space-y-6">
          <form onSubmit={handlePrefixSubmit} className="space-y-3">
            <div>
              <label htmlFor="topic-prefix-input" className="block text-sm font-semibold text-slate-900">
                Prefix Topik MQTT
              </label>
              <p className="mt-0.5 text-xs text-slate-600">
                Ubah prefix unik agar data tidak tercampur dengan perangkat lain di broker publik.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <input
                id="topic-prefix-input"
                type="text"
                value={prefixInput}
                onChange={(e) => setPrefixInput(e.target.value)}
                placeholder={DEFAULT_TOPIC_PREFIX}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Terapkan
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset ke prefix default"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Default
                </button>
              </div>
            </div>
          </form>

          <div className="border-t border-slate-100 pt-5">
            <form onSubmit={handleTestTempSubmit} className="space-y-3">
              <div>
                <label htmlFor="test-temp-input" className="block text-sm font-semibold text-slate-900">
                  Uji Kirim Data Suhu ({topics.suhu})
                </label>
                <p className="mt-0.5 text-xs text-slate-600">
                  Simulasikan pengiriman nilai suhu dari mikrokontroler ke broker MQTT.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <input
                  id="test-temp-input"
                  type="text"
                  value={testTempInput}
                  onChange={(e) => setTestTempInput(e.target.value)}
                  placeholder="29.4"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!isConnected}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Kirim Suhu
                </button>
              </div>
            </form>
          </div>

          {feedback && (
            <p className="text-xs text-slate-600 font-medium" role="status">
              {feedback}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
