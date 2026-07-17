import { Placeholder } from '@/components/Placeholder';

export default function SettingsPage() {
  return (
    <Placeholder
      eyebrow="KONFIGURASI"
      title="Settings"
      description="API keys, webhook, dan notifikasi."
      accent="var(--blue)"
      items={[
        'API key broker/exchange (enkripsi)',
        'n8n webhook URL',
        'Ollama endpoint + model selector',
        'Notifikasi: Telegram, WhatsApp, email',
      ]}
    />
  );
}
