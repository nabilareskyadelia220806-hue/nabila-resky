import { ConnectionBanner } from './components/ConnectionBanner';
import { HardwareIllustrationCard } from './components/HardwareIllustrationCard';
import { LampControlCard } from './components/LampControlCard';
import { NodeMcuGeneratorCard } from './components/NodeMcuGeneratorCard';
import { TemperatureCard } from './components/TemperatureCard';
import { TemperatureSimulatorCard } from './components/TemperatureSimulatorCard';
import { TopicAndTestDrawer } from './components/TopicAndTestDrawer';
import { useSmartHomeMqtt } from './hooks/useSmartHomeMqtt';

export default function App() {
  const {
    status,
    errorDetail,
    prefix,
    topics,
    lampu1,
    lampu2,
    lampu1UpdatedAt,
    lampu2UpdatedAt,
    pendingLamp,
    temperature,
    temperatureUpdatedAt,
    invalidTemperaturePayload,
    publishLamp,
    publishTestTemperature,
    updatePrefix,
    resetPrefix,
    reconnectNow,
  } = useSmartHomeMqtt();

  const isConnected = status === 'connected';

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-slate-900">
      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
            Panel Kontrol Smart Home
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
            <span>Kendali Perangkat &amp; Pemantauan Suhu Real-Time</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-xs text-slate-500">MQTT WebSocket</span>
          </div>
        </header>

        <div className="space-y-4">
          <ConnectionBanner
            status={status}
            errorDetail={errorDetail}
            onReconnect={reconnectNow}
          />

          <TemperatureCard
            temperature={temperature}
            topic={topics.suhu}
            updatedAt={temperatureUpdatedAt}
            invalidPayload={invalidTemperaturePayload}
          />

          <LampControlCard
            lampId="lampu1"
            title="Lampu 1"
            topic={topics.lampu1}
            state={lampu1}
            updatedAt={lampu1UpdatedAt}
            pendingCommand={pendingLamp.lampu1}
            isConnected={isConnected}
            onCommand={publishLamp}
          />

          <LampControlCard
            lampId="lampu2"
            title="Lampu 2"
            topic={topics.lampu2}
            state={lampu2}
            updatedAt={lampu2UpdatedAt}
            pendingCommand={pendingLamp.lampu2}
            isConnected={isConnected}
            onCommand={publishLamp}
          />

          <TemperatureSimulatorCard
            topic={topics.suhu}
            currentTemperature={temperature}
            isConnected={isConnected}
            onPublishTemperature={publishTestTemperature}
          />

          <HardwareIllustrationCard />

          <NodeMcuGeneratorCard topics={topics} />

          <TopicAndTestDrawer
            prefix={prefix}
            topics={topics}
            isConnected={isConnected}
            onUpdatePrefix={updatePrefix}
            onResetPrefix={resetPrefix}
            onPublishTestTemperature={publishTestTemperature}
          />
        </div>
      </main>
    </div>
  );
}
