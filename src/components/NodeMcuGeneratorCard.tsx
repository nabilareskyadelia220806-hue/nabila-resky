import { useMemo, useState } from 'react';
import { Check, Code2, Copy, Download, Eye, EyeOff } from 'lucide-react';
import type { SmartHomeTopics } from '../hooks/useSmartHomeMqtt';

interface NodeMcuGeneratorCardProps {
  topics: SmartHomeTopics;
}

type SensorMode = 'DHT11' | 'DHT22' | 'SIMULASI';
type OutputLogic = 'ACTIVE_HIGH' | 'ACTIVE_LOW';

const NODEMCU_PINS = ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'] as const;

function escapeCppString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function NodeMcuGeneratorCard({ topics }: NodeMcuGeneratorCardProps) {
  const [ssid, setSsid] = useState('kelas carlie');
  const [password, setPassword] = useState('12345678');
  const [showPassword, setShowPassword] = useState(true);
  const [pinLampu1, setPinLampu1] = useState('D1');
  const [pinLampu2, setPinLampu2] = useState('D2');
  const [pinSuhu, setPinSuhu] = useState('D5');
  const [sensorMode, setSensorMode] = useState<SensorMode>('DHT11');
  const [outputLogic, setOutputLogic] = useState<OutputLogic>('ACTIVE_HIGH');
  const [copied, setCopied] = useState(false);

  const generatedCode = useMemo(() => {
    const safeSsid = escapeCppString(ssid);
    const safePass = escapeCppString(password);
    const safeTopicLampu1 = escapeCppString(topics.lampu1);
    const safeTopicLampu2 = escapeCppString(topics.lampu2);
    const safeTopicSuhu = escapeCppString(topics.suhu);

    const onLevel = outputLogic === 'ACTIVE_HIGH' ? 'HIGH' : 'LOW';
    const offLevel = outputLogic === 'ACTIVE_HIGH' ? 'LOW' : 'HIGH';
    const usesDht = sensorMode !== 'SIMULASI';

    const dhtIncludes = usesDht ? `#include <DHT.h>\n` : '';
    const dhtConfig = usesDht
      ? `#define DHTPIN ${pinSuhu}\n#define DHTTYPE ${sensorMode}\nDHT dht(DHTPIN, DHTTYPE);\n`
      : `// Mode simulasi suhu tanpa sensor fisik DHT\n`;
    const dhtBegin = usesDht ? `  dht.begin();\n` : '';
    const readTempSnippet = usesDht
      ? `    float suhu = dht.readTemperature();
    if (!isnan(suhu)) {
      char payload[10];
      dtostrf(suhu, 4, 1, payload);
      client.publish(TOPIC_SUHU, payload, true);
      Serial.print("Suhu terkirim: ");
      Serial.println(payload);
    } else {
      Serial.println("Gagal membaca sensor DHT!");
    }`
      : `    float suhu = 26.0 + (random(0, 60) / 10.0);
    char payload[10];
    dtostrf(suhu, 4, 1, payload);
    client.publish(TOPIC_SUHU, payload, true);
    Serial.print("Suhu simulasi terkirim: ");
    Serial.println(payload);`;

    return `#include <ESP8266WiFi.h>
#include <PubSubClient.h>
${dhtIncludes}
// Konfigurasi WiFi / Access Point
const char* WIFI_SSID = "${safeSsid}";
const char* WIFI_PASS = "${safePass}";

// Konfigurasi Broker MQTT (HiveMQ Public)
const char* MQTT_BROKER = "broker.hivemq.com";
const int MQTT_PORT = 1883;

// Topik MQTT (sinkron dengan Dashboard)
const char* TOPIC_LAMPU1 = "${safeTopicLampu1}";
const char* TOPIC_LAMPU2 = "${safeTopicLampu2}";
const char* TOPIC_SUHU   = "${safeTopicSuhu}";

// Konfigurasi Pin NodeMCU ESP8266
const int PIN_LAMPU1 = ${pinLampu1};
const int PIN_LAMPU2 = ${pinLampu2};
${dhtConfig}
WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastTempPublish = 0;
const unsigned long TEMP_INTERVAL_MS = 3000;

void setupWiFi() {
  delay(10);
  Serial.println();
  Serial.print("Menghubungkan ke Access Point: ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.print("WiFi terhubung! IP: ");
  Serial.println(WiFi.localIP());
}

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  String message = "";
  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  message.trim();
  message.toUpperCase();

  Serial.print("Pesan masuk [");
  Serial.print(topic);
  Serial.print("]: ");
  Serial.println(message);

  if (String(topic) == TOPIC_LAMPU1) {
    if (message == "ON") {
      digitalWrite(PIN_LAMPU1, ${onLevel});
    } else if (message == "OFF") {
      digitalWrite(PIN_LAMPU1, ${offLevel});
    }
  } else if (String(topic) == TOPIC_LAMPU2) {
    if (message == "ON") {
      digitalWrite(PIN_LAMPU2, ${onLevel});
    } else if (message == "OFF") {
      digitalWrite(PIN_LAMPU2, ${offLevel});
    }
  }
}

void reconnectMQTT() {
  while (!client.connected()) {
    Serial.print("Menghubungkan ke broker MQTT...");
    String clientId = "NodeMCU_SmartHome_" + String(random(0xffff), HEX);

    if (client.connect(clientId.c_str())) {
      Serial.println("Terhubung!");
      client.subscribe(TOPIC_LAMPU1, 1);
      client.subscribe(TOPIC_LAMPU2, 1);
    } else {
      Serial.print("Gagal (rc=");
      Serial.print(client.state());
      Serial.println("), coba lagi dalam 3 detik...");
      delay(3000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LAMPU1, OUTPUT);
  pinMode(PIN_LAMPU2, OUTPUT);
  digitalWrite(PIN_LAMPU1, ${offLevel});
  digitalWrite(PIN_LAMPU2, ${offLevel});
${dhtBegin}
  setupWiFi();
  client.setServer(MQTT_BROKER, MQTT_PORT);
  client.setCallback(mqttCallback);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    setupWiFi();
  }

  if (!client.connected()) {
    reconnectMQTT();
  }
  client.loop();

  unsigned long now = millis();
  if (now - lastTempPublish >= TEMP_INTERVAL_MS) {
    lastTempPublish = now;
${readTempSnippet}
  }
}
`;
  }, [ssid, password, topics, pinLampu1, pinLampu2, pinSuhu, sensorMode, outputLogic]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'smart_home_nodemcu.ino';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-labelledby="nodemcu-generator-heading"
      className="w-full rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700"
            aria-hidden="true"
          >
            <Code2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 id="nodemcu-generator-heading" className="text-base font-semibold text-slate-900">
              Generator Kode NodeMCU (ESP8266)
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Sesuaikan nama Access Point, password WiFi, dan pin GPIO untuk langsung diunggah ke Arduino IDE
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nodemcu-ssid" className="block text-xs font-semibold text-slate-800">
            Nama Access Point (SSID)
          </label>
          <input
            id="nodemcu-ssid"
            type="text"
            value={ssid}
            onChange={(e) => setSsid(e.target.value)}
            placeholder="kelas carlie"
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="nodemcu-password" className="block text-xs font-semibold text-slate-800">
            Password Access Point
          </label>
          <div className="relative mt-1.5">
            <input
              id="nodemcu-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="12345678"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-3.5 pr-11 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label htmlFor="pin-lampu1" className="block text-xs font-semibold text-slate-800">
            Pin Lampu 1
          </label>
          <select
            id="pin-lampu1"
            value={pinLampu1}
            onChange={(e) => setPinLampu1(e.target.value)}
            className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            {NODEMCU_PINS.map((pin) => (
              <option key={pin} value={pin}>
                {pin}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pin-lampu2" className="block text-xs font-semibold text-slate-800">
            Pin Lampu 2
          </label>
          <select
            id="pin-lampu2"
            value={pinLampu2}
            onChange={(e) => setPinLampu2(e.target.value)}
            className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            {NODEMCU_PINS.map((pin) => (
              <option key={pin} value={pin}>
                {pin}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sensor-mode" className="block text-xs font-semibold text-slate-800">
            Sensor Suhu
          </label>
          <select
            id="sensor-mode"
            value={sensorMode}
            onChange={(e) => setSensorMode(e.target.value as SensorMode)}
            className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="DHT11">DHT11</option>
            <option value="DHT22">DHT22</option>
            <option value="SIMULASI">Simulasi</option>
          </select>
        </div>

        <div>
          <label htmlFor="pin-suhu" className="block text-xs font-semibold text-slate-800">
            Pin Sensor
          </label>
          <select
            id="pin-suhu"
            value={pinSuhu}
            disabled={sensorMode === 'SIMULASI'}
            onChange={(e) => setPinSuhu(e.target.value)}
            className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
          >
            {NODEMCU_PINS.map((pin) => (
              <option key={pin} value={pin}>
                {pin}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">Logika Output:</span>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setOutputLogic('ACTIVE_HIGH')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                outputLogic === 'ACTIVE_HIGH'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active HIGH (LED)
            </button>
            <button
              type="button"
              onClick={() => setOutputLogic('ACTIVE_LOW')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                outputLogic === 'ACTIVE_LOW'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active LOW (Relay)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Salin Kode
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Unduh .ino
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
          <span className="font-mono">smart_home_nodemcu.ino</span>
          <span className="font-mono">ESP8266 · PubSubClient</span>
        </div>
        <pre className="max-h-96 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
          <code>{generatedCode}</code>
        </pre>
      </div>
    </section>
  );
}
