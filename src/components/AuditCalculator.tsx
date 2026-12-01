import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  AuditInputs,
  TARIFF_TIERS,
  calculateAuditSavings,
  formatNumberId,
  formatRupiah,
} from '../data/energyData';

interface AuditCalculatorProps {
  inputs: AuditInputs;
  onChange: (next: AuditInputs) => void;
  onReset: () => void;
}

export const AuditCalculator: React.FC<AuditCalculatorProps> = ({
  inputs,
  onChange,
  onReset,
}) => {
  const results = calculateAuditSavings(inputs);
  const selectedTier = TARIFF_TIERS.find((t) => t.id === inputs.tariffId) ?? TARIFF_TIERS[0];

  return (
    <section
      aria-label="Simulasi Penghematan Bulanan"
      className="bg-white border border-[#E2E4DF] rounded-lg p-6 md:p-8 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E2E4DF]">
          <div>
            <p className="text-xs font-mono text-[#525855] tracking-normal">
              Kalkulator Audit Daya · Tarif PLN {selectedTier.category}
            </p>
            <h2 className="text-xl font-semibold text-[#141615] tracking-tight mt-1">
              Simulasi Penghematan Bulanan
            </h2>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#525855] hover:text-[#141615] border border-[#E2E4DF] hover:border-[#141615]/30 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
            title="Kembalikan nilai default simulasi"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {/* Control 1: Lampu LED 9W */}
          <div>
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <label
                htmlFor="slider-led-count"
                className="text-sm font-medium text-[#141615]"
              >
                Lampu konvensional diganti LED 9W
              </label>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#1B4332] whitespace-nowrap shrink-0">
                {inputs.ledCount} unit
              </span>
            </div>
            <input
              id="slider-led-count"
              type="range"
              min={1}
              max={24}
              step={1}
              value={inputs.ledCount}
              onChange={(e) =>
                onChange({ ...inputs, ledCount: Number(e.target.value) })
              }
              className="hardware-slider"
            />
            <div className="flex items-center justify-between text-xs text-[#525855] mt-2">
              <span>1 unit</span>
              <span className="font-mono tabular-nums">
                Durasi nyala: {inputs.ledHoursPerDay} jam/hari
              </span>
              <span>24 unit</span>
            </div>

            <div className="mt-3">
              <div className="flex items-baseline justify-between gap-4 mb-1.5">
                <label
                  htmlFor="slider-led-hours"
                  className="text-xs font-medium text-[#525855]"
                >
                  Rata-rata durasi nyala lampu per hari
                </label>
                <span className="font-mono tabular-nums text-xs font-semibold text-[#141615] whitespace-nowrap shrink-0">
                  {inputs.ledHoursPerDay} jam/hari
                </span>
              </div>
              <input
                id="slider-led-hours"
                type="range"
                min={2}
                max={14}
                step={1}
                value={inputs.ledHoursPerDay}
                onChange={(e) =>
                  onChange({ ...inputs, ledHoursPerDay: Number(e.target.value) })
                }
                className="hardware-slider"
              />
            </div>
          </div>

          {/* Control 2: Standby Devices */}
          <div className="pt-4 border-t border-[#E2E4DF]">
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <label
                htmlFor="slider-standby"
                className="text-sm font-medium text-[#141615]"
              >
                Perangkat siaga diputus via Smart Plug
              </label>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#1B4332] whitespace-nowrap shrink-0">
                {inputs.standbyDevices} perangkat
              </span>
            </div>
            <input
              id="slider-standby"
              type="range"
              min={0}
              max={12}
              step={1}
              value={inputs.standbyDevices}
              onChange={(e) =>
                onChange({ ...inputs, standbyDevices: Number(e.target.value) })
              }
              className="hardware-slider"
            />
            <div className="flex items-center justify-between text-xs text-[#525855] mt-2">
              <span>0 perangkat</span>
              <span>TV, dispenser, router, charger</span>
              <span>12 perangkat</span>
            </div>
          </div>

          {/* Control 3: PLN Tariff Tier */}
          <div className="pt-4 border-t border-[#E2E4DF]">
            <div className="flex items-baseline justify-between gap-2 mb-2.5">
              <span className="text-sm font-medium text-[#141615]">
                Golongan Daya Listrik PLN
              </span>
              <span className="font-mono tabular-nums text-xs text-[#525855]">
                Rp {formatNumberId(selectedTier.ratePerKwh, 2)}/kWh
              </span>
            </div>
            <div
              role="group"
              aria-label="Pilih Golongan Daya Listrik PLN"
              className="grid grid-cols-3 gap-2"
            >
              {TARIFF_TIERS.map((tier) => {
                const isActive = tier.id === inputs.tariffId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => onChange({ ...inputs, tariffId: tier.id })}
                    aria-pressed={isActive}
                    className={`px-3 py-2.5 rounded-md border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] ${
                      isActive
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-[#F7F7F5] text-[#141615] border-[#E2E4DF] hover:border-[#141615]/40'
                    }`}
                  >
                    <div className="font-mono tabular-nums text-xs font-semibold whitespace-nowrap">
                      {tier.shortLabel}
                    </div>
                    <div
                      className={`font-mono tabular-nums text-[11px] mt-0.5 whitespace-nowrap ${
                        isActive ? 'text-white/80' : 'text-[#525855]'
                      }`}
                    >
                      Rp {formatNumberId(tier.ratePerKwh, 0)}/kWh
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Output Readout Panel */}
      <div className="mt-7 pt-6 border-t border-[#E2E4DF]">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#F7F7F5] border border-[#E2E4DF] rounded-md p-3.5">
            <div className="text-xs text-[#525855]">Hemat Energi Bulanan</div>
            <div className="font-mono tabular-nums text-xl md:text-2xl font-semibold text-[#141615] mt-1">
              {formatNumberId(results.totalKwhMonthly, 1)}{' '}
              <span className="text-xs font-normal text-[#525855]">kWh</span>
            </div>
          </div>

          <div className="bg-[#F7F7F5] border border-[#E2E4DF] rounded-md p-3.5">
            <div className="text-xs text-[#525855]">Reduksi Emisi CO₂</div>
            <div className="font-mono tabular-nums text-xl md:text-2xl font-semibold text-[#1B4332] mt-1">
              {formatNumberId(results.co2KgMonthly, 1)}{' '}
              <span className="text-xs font-normal text-[#525855]">kg/bln</span>
            </div>
          </div>

          <div className="bg-[#1B4332] text-white rounded-md p-4">
            <div className="text-xs text-white/80">Penghematan / Bulan</div>
            <div className="font-mono tabular-nums text-lg md:text-xl font-semibold mt-1">
              {formatRupiah(results.rupiahMonthly)}
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#D97706]/40 rounded-md p-4">
            <div className="text-xs text-[#525855]">Proyeksi / Tahun</div>
            <div className="font-mono tabular-nums text-lg md:text-xl font-semibold text-[#D97706] mt-1">
              {formatRupiah(results.rupiahAnnual)}
            </div>
          </div>
        </div>

        <p className="mt-3 text-[11px] font-mono text-[#525855] leading-relaxed">
          Basis hitung: selisih 36W per lampu (45W → 9W LED), 12W beban siaga × 16 jam/hari per
          perangkat, dan faktor emisi grid 0,85 kg CO₂/kWh.
        </p>
      </div>
    </section>
  );
};
