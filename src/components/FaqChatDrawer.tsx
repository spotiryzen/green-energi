import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MessageSquare,
  X,
  Settings,
  Send,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import { getLocalFaqResponse } from '../data/faqFallback';

export const DEFAULT_WEBHOOK_URL =
  'https://n8n-n8n.awzz6p.easypanel.host/webhook/green-tech-faq';

const STORAGE_WEBHOOK_KEY = 'green_tech_n8n_webhook_url';
const STORAGE_SESSION_KEY = 'green_tech_chat_session_id';

export type WebhookConnectionState = 'ready' | 'connected' | 'fallback';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'notice';
  content: string;
  timestamp: string;
  source?: 'n8n' | 'local';
}

const FAQ_PRESETS = [
  'Cara hitung kapasitas PLTS rumah 1300 VA?',
  'Apa itu vampire power dan cara hentikannya?',
  'Beda lampu LED EcoBright dengan lampu biasa?',
  'Cara pasang Smart WiFi Plug?',
];

function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_SESSION_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? `gt-${crypto.randomUUID()}`
        : `gt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    localStorage.setItem(STORAGE_SESSION_KEY, generated);
    return generated;
  } catch {
    return `gt-${Date.now()}`;
  }
}

function getInitialWebhookUrl(): string {
  try {
    return localStorage.getItem(STORAGE_WEBHOOK_KEY) || DEFAULT_WEBHOOK_URL;
  } catch {
    return DEFAULT_WEBHOOK_URL;
  }
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function extractWebhookReply(payload: unknown): string | null {
  if (!payload) return null;
  if (typeof payload === 'string') {
    return payload.trim() || null;
  }
  if (Array.isArray(payload)) {
    if (payload.length === 0) return null;
    return extractWebhookReply(payload[0]);
  }
  if (typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidates = [
      obj.output,
      obj.reply,
      obj.text,
      obj.message,
      obj.answer,
      obj.response,
    ];
    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        return candidate.trim();
      }
    }
    if (obj.data && typeof obj.data === 'object') {
      return extractWebhookReply(obj.data);
    }
  }
  return null;
}

interface FaqChatDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  queuedPrompt: string | null;
  onPromptConsumed: () => void;
  onWebhookStateChange: (state: WebhookConnectionState, url: string) => void;
}

export const FaqChatDrawer: React.FC<FaqChatDrawerProps> = ({
  isOpen,
  onOpenChange,
  queuedPrompt,
  onPromptConsumed,
  onWebhookStateChange,
}) => {
  const [webhookUrl, setWebhookUrl] = useState<string>(getInitialWebhookUrl);
  const [draftWebhookUrl, setDraftWebhookUrl] = useState<string>(getInitialWebhookUrl);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsSavedNote, setSettingsSavedNote] = useState(false);

  const [sessionId] = useState<string>(getOrCreateSessionId);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [connectionState, setConnectionState] =
    useState<WebhookConnectionState>('ready');

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content:
        'Halo. Saya Asisten Teknis ENERGI BERSIH // LAB. Ajukan pertanyaan seputar audit listrik rumah tangga, kalkulasi PLTS Atap, atau spesifikasi perangkat hemat daya.',
      timestamp: formatTimeNow(),
      source: 'local',
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onWebhookStateChange(connectionState, webhookUrl);
  }, [connectionState, webhookUrl, onWebhookStateChange]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages.length]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isSending) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: formatTimeNow(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInputValue('');
      setIsSending(true);

      const targetUrl = webhookUrl.trim() || DEFAULT_WEBHOOK_URL;

      try {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 12000);

        const response = await fetch(targetUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chatInput: trimmed,
            sessionId,
            source: 'green-tech-landing-page',
          }),
          signal: controller.signal,
        });

        window.clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const contentType = response.headers.get('content-type') || '';
        let parsedReply: string | null = null;

        if (contentType.includes('application/json')) {
          const json = await response.json();
          parsedReply = extractWebhookReply(json);
        } else {
          const textBody = await response.text();
          try {
            const json = JSON.parse(textBody);
            parsedReply = extractWebhookReply(json);
          } catch {
            parsedReply = textBody.trim() || null;
          }
        }

        if (!parsedReply) {
          throw new Error('Respons webhook kosong atau format tidak dikenali');
        }

        setConnectionState('connected');
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: parsedReply,
            timestamp: formatTimeNow(),
            source: 'n8n',
          },
        ]);
      } catch {
        setConnectionState('fallback');
        const fallbackAnswer = getLocalFaqResponse(trimmed);
        setMessages((prev) => [
          ...prev,
          {
            id: `n-${Date.now()}`,
            role: 'notice',
            content:
              'Webhook n8n tidak merespons atau terblokir kebijakan CORS browser. Menampilkan jawaban terverifikasi dari basis pengetahuan lokal.',
            timestamp: formatTimeNow(),
          },
          {
            id: `a-${Date.now() + 1}`,
            role: 'assistant',
            content: fallbackAnswer,
            timestamp: formatTimeNow(),
            source: 'local',
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [isSending, sessionId, webhookUrl]
  );

  useEffect(() => {
    if (isOpen && queuedPrompt) {
      const promptToRun = queuedPrompt;
      onPromptConsumed();
      void sendMessage(promptToRun);
    }
  }, [isOpen, queuedPrompt, onPromptConsumed, sendMessage]);

  const handleSaveWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftWebhookUrl.trim() || DEFAULT_WEBHOOK_URL;
    setWebhookUrl(cleaned);
    setDraftWebhookUrl(cleaned);
    setConnectionState('ready');
    try {
      localStorage.setItem(STORAGE_WEBHOOK_KEY, cleaned);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setSettingsSavedNote(true);
    setTimeout(() => {
      setSettingsSavedNote(false);
      setShowSettings(false);
    }, 800);
  };

  const handleResetWebhook = () => {
    setDraftWebhookUrl(DEFAULT_WEBHOOK_URL);
    setWebhookUrl(DEFAULT_WEBHOOK_URL);
    setConnectionState('ready');
    try {
      localStorage.setItem(STORAGE_WEBHOOK_KEY, DEFAULT_WEBHOOK_URL);
    } catch {
      // Ignore storage failures
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end">
      {isOpen ? (
        <aside
          aria-label="Asisten FAQ Energi & Green Tech"
          className="w-[calc(100vw-2rem)] sm:w-[410px] h-[560px] max-h-[82vh] bg-white border border-[#E2E4DF] rounded-lg shadow-xl flex flex-col overflow-hidden"
        >
          {/* Chat Header */}
          <div className="px-4 py-3.5 bg-[#141615] text-white flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                Asisten FAQ Energi & Green Tech
              </div>
              <div className="text-[11px] font-mono text-white/75 truncate mt-0.5">
                {connectionState === 'connected'
                  ? 'Webhook n8n Aktif'
                  : connectionState === 'fallback'
                  ? 'Mode Basis Lokal (Fallback)'
                  : 'Siap terhubung ke n8n'}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowSettings((s) => !s)}
                aria-label="Pengaturan URL Webhook n8n"
                aria-expanded={showSettings}
                title="Pengaturan Webhook n8n"
                className={`p-2 rounded-md transition-colors cursor-pointer ${
                  showSettings
                    ? 'bg-white/20 text-white'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Tutup jendela chat"
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Collapsible Webhook Settings Panel */}
          {showSettings && (
            <form
              onSubmit={handleSaveWebhook}
              className="px-4 py-3 bg-[#F7F7F5] border-b border-[#E2E4DF] space-y-2.5 shrink-0"
            >
              <div className="flex items-center justify-between">
                <label
                  htmlFor="n8n-webhook-input"
                  className="text-xs font-medium text-[#141615]"
                >
                  Endpoint Webhook n8n (POST JSON)
                </label>
                <button
                  type="button"
                  onClick={handleResetWebhook}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-[#525855] hover:text-[#141615] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Default</span>
                </button>
              </div>
              <input
                id="n8n-webhook-input"
                type="url"
                value={draftWebhookUrl}
                onChange={(e) => setDraftWebhookUrl(e.target.value)}
                placeholder={DEFAULT_WEBHOOK_URL}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#E2E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#525855] truncate">
                  Sesi: {sessionId.slice(0, 14)}
                </span>
                <button
                  type="submit"
                  className="px-3 py-1 bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-medium rounded-md transition-colors cursor-pointer shrink-0"
                >
                  {settingsSavedNote ? 'Tersimpan' : 'Simpan URL'}
                </button>
              </div>
            </form>
          )}

          {/* Message Transcript */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F7F7F5]">
            {messages.map((msg) => {
              if (msg.role === 'notice') {
                return (
                  <div
                    key={msg.id}
                    className="flex items-start gap-2 px-3 py-2 bg-[#FFFBEB] border border-[#D97706]/40 rounded-md text-[11px] text-[#92400E] leading-relaxed"
                  >
                    <AlertCircle
                      className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D97706]"
                      aria-hidden="true"
                    />
                    <span>{msg.content}</span>
                  </div>
                );
              }

              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] px-3.5 py-2.5 rounded-md text-xs leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#1B4332] text-white'
                        : 'bg-white border border-[#E2E4DF] text-[#141615]'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <div className="mt-1 px-1 text-[10px] font-mono text-[#525855]">
                    {isUser ? 'Anda' : msg.source === 'n8n' ? 'n8n Agent' : 'Basis Lokal'} ·{' '}
                    {msg.timestamp}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-start">
                <div className="bg-white border border-[#E2E4DF] rounded-md px-3.5 py-2.5 text-xs font-mono text-[#525855]">
                  Memproses jawaban teknis...
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Preset FAQ Chips */}
          <div className="px-3 pt-2.5 pb-2 bg-white border-t border-[#E2E4DF] shrink-0">
            <div className="text-[11px] font-medium text-[#525855] mb-1.5">
              Pertanyaan Cepat:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FAQ_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={isSending}
                  onClick={() => void sendMessage(preset)}
                  className="text-left text-[11px] px-2.5 py-1.5 bg-[#F7F7F5] hover:bg-[#1B4332] hover:text-white text-[#141615] border border-[#E2E4DF] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(inputValue);
            }}
            className="px-3 py-3 bg-white border-t border-[#E2E4DF] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Tulis pertanyaan efisiensi energi..."
              disabled={isSending}
              className="flex-1 px-3 py-2 text-xs bg-[#F7F7F5] border border-[#E2E4DF] rounded-md focus:outline-none focus:border-[#1B4332] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isSending || !inputValue.trim()}
              aria-label="Kirim pertanyaan"
              className="px-3.5 py-2 bg-[#1B4332] hover:bg-[#143326] disabled:bg-[#E2E4DF] disabled:text-[#525855] text-white rounded-md transition-colors cursor-pointer flex items-center justify-center shrink-0"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          className="inline-flex items-center gap-2.5 px-4 py-3 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md shadow-lg border border-[#141615]/10 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span>Asisten FAQ Energi</span>
        </button>
      )}
    </div>
  );
};
