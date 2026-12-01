import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MessageSquare,
  X,
  Send,
  AlertCircle,
} from 'lucide-react';
import { getLocalFaqResponse } from '../data/faqFallback';

export const DEFAULT_WEBHOOK_URL =
  'https://n8n-n8n.awzz6p.easypanel.host/webhook/green-tech-faq';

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

function renderFormattedText(text: string): React.ReactNode {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

async function fetchWebhookWithProxyFallback(
  targetUrl: string,
  payload: { chatInput: string; sessionId: string; source: string },
  timeoutMs = 35000
): Promise<{ response: Response; viaProxy: boolean }> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    try {
      const directResponse = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      return { response: directResponse, viaProxy: false };
    } catch (directErr) {
      if (directErr instanceof Error && directErr.name === 'AbortError') {
        throw directErr;
      }
      const proxyResponse = await fetch('/api/faq', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...payload,
          webhookUrl: targetUrl,
        }),
        signal: controller.signal,
      });
      return { response: proxyResponse, viaProxy: true };
    }
  } finally {
    window.clearTimeout(timeoutId);
  }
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
    onWebhookStateChange(connectionState, DEFAULT_WEBHOOK_URL);
  }, [connectionState, onWebhookStateChange]);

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

      try {
        const { response } = await fetchWebhookWithProxyFallback(
          DEFAULT_WEBHOOK_URL,
          {
            chatInput: trimmed,
            sessionId,
            source: 'green-tech-landing-page',
          },
          35000
        );

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('INACTIVE_404');
          }
          if (response.status === 504) {
            throw new Error('TIMEOUT');
          }
          throw new Error(`HTTP_${response.status}`);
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
          throw new Error('EMPTY_REPLY');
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
      } catch (err) {
        setConnectionState('fallback');
        const errName = err instanceof Error ? err.name : '';
        const errCode = err instanceof Error ? err.message : '';
        const noticeText =
          errCode === 'INACTIVE_404'
            ? 'Layanan asisten daring sedang tidak aktif. Menampilkan jawaban terverifikasi dari basis pengetahuan lokal.'
            : errName === 'AbortError' || errCode === 'TIMEOUT'
            ? 'Waktu tunggu respons melebihi batas. Menampilkan jawaban terverifikasi dari basis pengetahuan lokal.'
            : 'Koneksi ke layanan asisten sedang terganggu. Menampilkan jawaban terverifikasi dari basis pengetahuan lokal.';

        const fallbackAnswer = getLocalFaqResponse(trimmed);
        setMessages((prev) => [
          ...prev,
          {
            id: `n-${Date.now()}`,
            role: 'notice',
            content: noticeText,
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
    [isSending, sessionId]
  );

  useEffect(() => {
    if (isOpen && queuedPrompt) {
      const promptToRun = queuedPrompt;
      onPromptConsumed();
      void sendMessage(promptToRun);
    }
  }, [isOpen, queuedPrompt, onPromptConsumed, sendMessage]);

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
                Konsultasi Efisiensi Energi & Produk
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Tutup jendela chat"
              className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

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
                    {isUser ? msg.content : renderFormattedText(msg.content)}
                  </div>
                  <div className="mt-1 px-1 text-[10px] font-mono text-[#525855]">
                    {isUser ? 'Anda' : msg.source === 'n8n' ? 'Asisten Teknis' : 'Basis Lokal'} ·{' '}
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
