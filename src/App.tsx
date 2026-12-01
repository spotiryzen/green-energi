import React, { useState, useCallback } from 'react';
import { ArrowDownRight, MessageSquare, ShoppingBag, Check, Sun, Wind } from 'lucide-react';
import {
  AuditInputs,
  COMPARISON_ROWS,
  EDUCATION_CARDS,
  PRODUCTS,
  ProductItem,
  RENEWABLE_IMAGE,
  RENEWABLE_TABS,
} from './data/energyData';
import { AuditCalculator } from './components/AuditCalculator';
import {
  DEFAULT_WEBHOOK_URL,
  FaqChatDrawer,
  WebhookConnectionState,
} from './components/FaqChatDrawer';
import { OrderModal } from './components/OrderModal';

const DEFAULT_AUDIT_INPUTS: AuditInputs = {
  ledCount: 8,
  ledHoursPerDay: 6,
  standbyDevices: 4,
  tariffId: '1300',
};

export default function App() {
  const [auditInputs, setAuditInputs] = useState<AuditInputs>(DEFAULT_AUDIT_INPUTS);
  const [activeRenewableTab, setActiveRenewableTab] = useState<'solar' | 'hybrid'>('solar');
  const [selectedOrderProduct, setSelectedOrderProduct] = useState<ProductItem | null>(null);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);
  const [webhookState, setWebhookState] = useState<WebhookConnectionState>('ready');
  const [activeWebhookUrl, setActiveWebhookUrl] = useState<string>(DEFAULT_WEBHOOK_URL);

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleOpenChatWithPrompt = (promptText: string) => {
    setQueuedPrompt(promptText);
    setIsChatOpen(true);
  };

  const handlePromptConsumed = useCallback(() => {
    setQueuedPrompt(null);
  }, []);

  const handleWebhookStateChange = useCallback(
    (state: WebhookConnectionState, url: string) => {
      setWebhookState(state);
      setActiveWebhookUrl(url);
    },
    []
  );

  const activeRenewableSpec =
    RENEWABLE_TABS.find((tab) => tab.id === activeRenewableTab) ?? RENEWABLE_TABS[0];

  const webhookHostLabel = (() => {
    try {
      return new URL(activeWebhookUrl).host;
    } catch {
      return 'n8n-webhook';
    }
  })();

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#141615] flex flex-col">
      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#E2E4DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="font-mono text-sm sm:text-base font-semibold tracking-tight text-[#141615] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            ENERGI BERSIH // LAB
          </a>

          {/* Zone 2: Concise Anchor Links */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525855]"
          >
            <a
              href="#audit-listrik"
              className="hover:text-[#141615] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Audit Listrik
            </a>
            <a
              href="#energi-terbarukan"
              className="hover:text-[#141615] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Energi Terbarukan
            </a>
            <a
              href="#perangkat-hemat-daya"
              className="hover:text-[#141615] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Perangkat Hemat Daya
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#1B4332] hover:bg-[#143326] text-white text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tanya Teknis</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section & Interactive Electricity Audit Calculator */}
        <section
          id="audit-listrik"
          className="border-b border-[#E2E4DF] py-12 md:py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Column: Editorial Headline & Direct Steps */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-8">
                <div>
                  <p className="text-xs font-mono text-[#525855]">
                    Dokumentasi Efisiensi Energi · Residensial Indonesia
                  </p>

                  <h1
                    className="mt-4 font-semibold text-[#141615] tracking-tight leading-[1.12] [text-wrap:balance]"
                    style={{ fontSize: 'clamp(2.15rem, 3.6vw, 3.25rem)' }}
                  >
                    Pangkas Tagihan Listrik Hingga 40% Tanpa Mengurangi Kenyamanan Rumah.
                  </h1>

                  <p className="mt-5 text-base text-[#525855] leading-relaxed max-w-xl">
                    Mulai dari memutus beban siaga (vampire power) perangkat rumah tangga,
                    mengganti pencahayaan ke LED efisiensi tinggi, hingga transisi bertahap ke
                    PLTS atap dan otomasi pintar berbasis jadwal konsumsi nyata.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href="#perangkat-hemat-daya"
                      className="inline-flex items-center gap-2 px-5 py-3 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Lihat Perangkat Hemat Daya</span>
                      <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                    </a>

                    <a
                      href="#edukasi-harian"
                      className="inline-flex items-center px-4 py-3 text-sm font-medium text-[#141615] hover:text-[#1B4332] border border-[#E2E4DF] bg-white rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      Pelajari Audit Harian
                    </a>
                  </div>
                </div>

                {/* Technical Proof Strip anchored to bottom of left column */}
                <div className="grid grid-cols-3 border border-[#E2E4DF] bg-white rounded-lg divide-x divide-[#E2E4DF]">
                  <div className="p-4">
                    <div className="font-mono tabular-nums text-lg sm:text-xl font-semibold text-[#141615]">
                      10–15%
                    </div>
                    <div className="text-xs text-[#525855] mt-1 leading-snug">
                      Porsi pemborosan dari beban siaga rumah tangga
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="font-mono tabular-nums text-lg sm:text-xl font-semibold text-[#1B4332]">
                      80%
                    </div>
                    <div className="text-xs text-[#525855] mt-1 leading-snug">
                      Penurunan daya lampu 45W ke LED 9W
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="font-mono tabular-nums text-lg sm:text-xl font-semibold text-[#D97706]">
                      25 Thn
                    </div>
                    <div className="text-xs text-[#525855] mt-1 leading-snug">
                      Masa operasi efektif modul PLTS Atap
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Interactive Electricity Audit Calculator */}
              <div className="lg:col-span-6 flex">
                <div className="w-full">
                  <AuditCalculator
                    inputs={auditInputs}
                    onChange={setAuditInputs}
                    onReset={() => setAuditInputs(DEFAULT_AUDIT_INPUTS)}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Edukasi Mengurangi Konsumsi Listrik */}
        <section
          id="edukasi-harian"
          className="border-b border-[#E2E4DF] py-16 md:py-20 bg-white"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-[#525855]">
                Bagian 01 · Manajemen Beban & Kebiasaan Harian
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#141615] tracking-tight [text-wrap:balance]">
                Edukasi Mengurangi Konsumsi Listrik
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#525855] leading-relaxed">
                Tiga intervensi teknis berbiaya rendah untuk menekan pemakaian kWh tanpa
                mengurangi fungsi ruang maupun kenyamanan penghuni.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {EDUCATION_CARDS.map((card) => (
                <article
                  key={card.index}
                  className="bg-[#F7F7F5] border border-[#E2E4DF] rounded-lg p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#E2E4DF]">
                      <span className="font-mono tabular-nums text-2xl font-semibold text-[#141615]">
                        {card.index}
                      </span>
                      <span className="font-mono tabular-nums text-xs font-medium text-[#1B4332]">
                        {card.impactMetric}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-semibold text-[#141615] leading-snug">
                      {card.title}
                    </h3>

                    <p className="mt-3 text-sm text-[#525855] leading-relaxed">
                      {card.summary}
                    </p>

                    <ul className="mt-5 space-y-2.5">
                      {card.actionChecklist.map((step, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs text-[#141615] leading-relaxed"
                        >
                          <Check
                            className="w-3.5 h-3.5 text-[#1B4332] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-6 pt-4 border-t border-[#E2E4DF] font-mono text-[11px] text-[#525855] leading-relaxed">
                    {card.technicalNote}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Manfaat Energi Terbarukan */}
        <section
          id="energi-terbarukan"
          className="border-b border-[#E2E4DF] py-16 md:py-20 bg-[#F7F7F5]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-mono text-[#525855]">
                  Bagian 02 · Pembangkit Mandiri Skala Residensial
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#141615] tracking-tight [text-wrap:balance]">
                  Manfaat Energi Terbarukan Surya & Angin
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#525855] leading-relaxed">
                  Kombinasi fotovoltaik atap dan turbin angin mikro memberikan jalur transisi
                  nyata menuju kemandirian energi rumah tangga di iklim tropis.
                </p>
              </div>

              {/* Tab Switcher */}
              <div
                role="tablist"
                aria-label="Pilih Sistem Energi Terbarukan"
                className="inline-flex p-1 bg-white border border-[#E2E4DF] rounded-md self-start md:self-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeRenewableTab === 'solar'}
                  onClick={() => setActiveRenewableTab('solar')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeRenewableTab === 'solar'
                      ? 'bg-[#1B4332] text-white'
                      : 'text-[#525855] hover:text-[#141615]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PLTS Atap</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeRenewableTab === 'hybrid'}
                  onClick={() => setActiveRenewableTab('hybrid')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeRenewableTab === 'hybrid'
                      ? 'bg-[#1B4332] text-white'
                      : 'text-[#525855] hover:text-[#141615]'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Angin & Hybrid</span>
                </button>
              </div>
            </div>

            {/* Active Tab Breakdown + Architectural Photo */}
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E2E4DF] rounded-lg overflow-hidden">
              <div className="lg:col-span-6 p-6 md:p-8 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-mono text-[#D97706]">
                    {activeRenewableSpec.tabLabel}
                  </div>
                  <h3 className="mt-2 text-xl sm:text-2xl font-semibold text-[#141615] tracking-tight">
                    {activeRenewableSpec.headline}
                  </h3>
                  <p className="mt-3 text-sm text-[#525855] leading-relaxed">
                    {activeRenewableSpec.description}
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {activeRenewableSpec.highlights.map((item) => (
                      <div
                        key={item.label}
                        className="p-3.5 bg-[#F7F7F5] border border-[#E2E4DF] rounded-md"
                      >
                        <div className="text-[11px] text-[#525855]">{item.label}</div>
                        <div className="font-mono tabular-nums text-sm font-semibold text-[#141615] mt-1">
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-6 pt-4 border-t border-[#E2E4DF] text-xs text-[#525855] leading-relaxed">
                  <span className="font-semibold text-[#141615]">Kesesuaian Lokasi: </span>
                  {activeRenewableSpec.suitability}
                </p>
              </div>

              <div className="lg:col-span-6 bg-[#E2E4DF]/40 min-h-[260px] lg:min-h-full relative">
                {failedImages['renewable'] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#F7F7F5]">
                    <Sun className="w-8 h-8 text-[#1B4332]" aria-hidden="true" />
                    <p className="mt-3 text-sm font-medium text-[#141615]">
                      Ilustrasi Sistem Hybrid PLTS Atap & Turbin Angin Mikro
                    </p>
                  </div>
                ) : (
                  <img
                    src={RENEWABLE_IMAGE.path}
                    alt={RENEWABLE_IMAGE.alt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, renewable: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>

            {/* Technical Comparison Table */}
            <div className="mt-8 bg-white border border-[#E2E4DF] rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E4DF] flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#141615]">
                  Matriks Perbandingan Teknis Sistem Energi Terbarukan
                </h3>
                <span className="text-xs font-mono text-[#525855]">
                  Skala Residensial · 1 kW – 5 kW
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="border-b border-[#E2E4DF] bg-[#F7F7F5] text-xs font-mono text-[#525855]">
                      <th scope="col" className="py-3.5 px-6 font-medium w-[19%]">
                        Parameter
                      </th>
                      <th scope="col" className="py-3.5 px-6 font-medium w-[27%]">
                        PLTS Atap (Panel Surya)
                      </th>
                      <th scope="col" className="py-3.5 px-6 font-medium w-[27%]">
                        Turbin Angin Mikro
                      </th>
                      <th scope="col" className="py-3.5 px-6 font-medium w-[27%] text-[#1B4332]">
                        Sistem Hybrid Surya-Angin
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E4DF] text-xs sm:text-sm">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.parameter} className="hover:bg-[#F7F7F5]/60">
                        <th
                          scope="row"
                          className="py-4 px-6 font-medium text-[#141615] align-top"
                        >
                          {row.parameter}
                        </th>
                        <td className="py-4 px-6 text-[#525855] align-top leading-relaxed">
                          {row.solar}
                        </td>
                        <td className="py-4 px-6 text-[#525855] align-top leading-relaxed">
                          {row.wind}
                        </td>
                        <td className="py-4 px-6 text-[#141615] font-medium align-top leading-relaxed">
                          {row.hybrid}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Katalog Produk Hemat Energi & Smart Home */}
        <section
          id="perangkat-hemat-daya"
          className="border-b border-[#E2E4DF] py-16 md:py-20 bg-white"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-mono text-[#525855]">
                  Bagian 03 · Katalog Perangkat Keras Teruji
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#141615] tracking-tight [text-wrap:balance]">
                  Perangkat Hemat Energi & Smart Home
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#525855] leading-relaxed">
                  Perangkat siap pasang untuk langsung menerapkan hasil audit listrik di rumah
                  Anda, lengkap dengan garansi spesifikasi dan dukungan teknis.
                </p>
              </div>
              <div className="text-xs font-mono text-[#525855]">
                Harga resmi dalam Rupiah (IDR) · Garansi 2 Tahun
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {PRODUCTS.map((product) => (
                <article
                  key={product.id}
                  className="bg-[#F7F7F5] border border-[#E2E4DF] rounded-lg overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    {/* Product Photo (4:3 Aspect Ratio) */}
                    <div className="aspect-[4/3] bg-white border-b border-[#E2E4DF] overflow-hidden">
                      {failedImages[product.id] ? (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F7F7F5]">
                          <ShoppingBag
                            className="w-7 h-7 text-[#1B4332]"
                            aria-hidden="true"
                          />
                          <span className="mt-2 text-xs font-mono text-[#525855]">
                            {product.sku}
                          </span>
                        </div>
                      ) : (
                        <img
                          src={product.imagePath}
                          alt={product.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="p-6">
                      <div className="text-[11px] font-mono text-[#525855]">
                        {product.sku} · {product.subtitle}
                      </div>

                      <h3 className="mt-2 text-lg font-semibold text-[#141615] leading-snug">
                        {product.name}
                      </h3>

                      <div className="mt-3 font-mono tabular-nums text-xl font-semibold text-[#1B4332]">
                        {product.formattedPrice}
                      </div>

                      <ul className="mt-4 pt-4 border-t border-[#E2E4DF] space-y-2">
                        {product.specs.map((spec, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs text-[#525855] leading-relaxed"
                          >
                            <span
                              aria-hidden="true"
                              className="font-mono text-[#1B4332] font-semibold"
                            >
                              ·
                            </span>
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="px-6 pb-6 pt-2 flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderProduct(product)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pesan Paket</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenChatWithPrompt(product.chatPrompt)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-white hover:bg-[#141615] hover:text-white text-[#141615] border border-[#E2E4DF] text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tanya Produk di Chat</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Clean Technical Footer */}
      <footer className="bg-[#141615] text-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/15">
            <div className="md:col-span-5">
              <div className="font-mono text-sm font-semibold tracking-tight">
                ENERGI BERSIH // LAB
              </div>
              <p className="mt-3 text-xs sm:text-sm text-white/70 leading-relaxed max-w-md">
                Inisiatif edukasi teknis dan penyediaan perangkat hemat energi untuk
                membantu rumah tangga Indonesia menurunkan konsumsi listrik harian secara
                terukur.
              </p>
            </div>

            <div className="md:col-span-3">
              <div className="text-xs font-mono text-white/60">Navigasi Cepat</div>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-white/85">
                <li>
                  <a href="#audit-listrik" className="hover:underline underline-offset-4">
                    Simulasi Penghematan
                  </a>
                </li>
                <li>
                  <a href="#edukasi-harian" className="hover:underline underline-offset-4">
                    Edukasi Beban Siaga
                  </a>
                </li>
                <li>
                  <a href="#energi-terbarukan" className="hover:underline underline-offset-4">
                    PLTS & Turbin Angin
                  </a>
                </li>
                <li>
                  <a href="#perangkat-hemat-daya" className="hover:underline underline-offset-4">
                    Katalog Perangkat
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <div className="text-xs font-mono text-white/60">
                Status Koneksi Webhook FAQ
              </div>
              <div className="mt-3 p-3.5 bg-white/5 border border-white/15 rounded-md space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-white">
                    {webhookState === 'connected'
                      ? 'Terhubung ke Webhook n8n'
                      : webhookState === 'fallback'
                      ? 'Mode Basis Lokal (Fallback)'
                      : 'Endpoint n8n Siap'}
                  </span>
                  <span className="font-mono text-[11px] text-[#D97706]">
                    {webhookState === 'connected'
                      ? 'HTTP 200'
                      : webhookState === 'fallback'
                      ? 'FALLBACK'
                      : 'STANDBY'}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-white/65 truncate">
                  Host: {webhookHostLabel}
                </div>
                <button
                  type="button"
                  onClick={() => setIsChatOpen(true)}
                  className="text-xs font-medium text-white underline underline-offset-4 hover:text-white/80 cursor-pointer"
                >
                  Buka Asisten FAQ & Pengaturan Webhook
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/60">
            <span>© 2026 ENERGI BERSIH // LAB. Katalog & Edukasi Hemat Energi.</span>
            <span className="font-mono">
              Referensi Tarif PLN R-1/TR & R-2/R-3 · Faktor Emisi 0,85 kg CO₂/kWh
            </span>
          </div>
        </div>
      </footer>

      {/* Order Modal */}
      <OrderModal
        product={selectedOrderProduct}
        onClose={() => setSelectedOrderProduct(null)}
      />

      {/* Collapsible Floating n8n FAQ Chatbot Drawer */}
      <FaqChatDrawer
        isOpen={isChatOpen}
        onOpenChange={setIsChatOpen}
        queuedPrompt={queuedPrompt}
        onPromptConsumed={handlePromptConsumed}
        onWebhookStateChange={handleWebhookStateChange}
      />
    </div>
  );
}
