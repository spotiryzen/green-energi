export interface TariffTier {
  id: '1300' | '2200' | '3500';
  label: string;
  shortLabel: string;
  ratePerKwh: number;
  typicalMonthlyKwh: number;
  category: string;
}

export const TARIFF_TIERS: TariffTier[] = [
  {
    id: '1300',
    label: '1.300 VA',
    shortLabel: '1.300 VA',
    ratePerKwh: 1444.7,
    typicalMonthlyKwh: 220,
    category: 'R-1/TR',
  },
  {
    id: '2200',
    label: '2.200 VA',
    shortLabel: '2.200 VA',
    ratePerKwh: 1444.7,
    typicalMonthlyKwh: 340,
    category: 'R-1/TR',
  },
  {
    id: '3500',
    label: '3.500+ VA',
    shortLabel: '3.500+ VA',
    ratePerKwh: 1699.53,
    typicalMonthlyKwh: 560,
    category: 'R-2/R-3',
  },
];

export interface AuditInputs {
  ledCount: number;
  ledHoursPerDay: number;
  standbyDevices: number;
  tariffId: TariffTier['id'];
}

export interface AuditResults {
  ledKwhMonthly: number;
  standbyKwhMonthly: number;
  totalKwhMonthly: number;
  rupiahMonthly: number;
  rupiahAnnual: number;
  co2KgMonthly: number;
  co2KgAnnual: number;
  estimatedBillReductionPct: number;
}

/**
 * Perhitungan audit teknis berbasis parameter riil rumah tangga Indonesia:
 * - Penggantian lampu konvensional 45W -> LED 9W menghemat 36W per titik lampu.
 * - Pemutusan beban siaga (vampire power) rata-rata 12W/perangkat selama 16 jam siaga per hari.
 * - Faktor emisi grid PLN Jawa-Madura-Bali / nasional rata-rata: 0,85 kg CO2 per kWh.
 */
export function calculateAuditSavings(inputs: AuditInputs): AuditResults {
  const tier = TARIFF_TIERS.find((t) => t.id === inputs.tariffId) ?? TARIFF_TIERS[0];

  const ledWattsSaved = 36; // 45W konvensional - 9W LED EcoBright
  const ledKwhMonthly = (inputs.ledCount * ledWattsSaved * inputs.ledHoursPerDay * 30) / 1000;

  const standbyWattsPerDevice = 12; // Rata-rata TV, dispenser, set-top box, rice cooker standby, charger
  const standbyIdleHoursPerDay = 16;
  const standbyKwhMonthly =
    (inputs.standbyDevices * standbyWattsPerDevice * standbyIdleHoursPerDay * 30) / 1000;

  const totalKwhMonthly = ledKwhMonthly + standbyKwhMonthly;
  const rupiahMonthly = totalKwhMonthly * tier.ratePerKwh;
  const rupiahAnnual = rupiahMonthly * 12;

  const emissionFactorKgPerKwh = 0.85;
  const co2KgMonthly = totalKwhMonthly * emissionFactorKgPerKwh;
  const co2KgAnnual = co2KgMonthly * 12;

  const estimatedBillReductionPct = Math.min(
    45,
    Math.round((totalKwhMonthly / tier.typicalMonthlyKwh) * 100)
  );

  return {
    ledKwhMonthly,
    standbyKwhMonthly,
    totalKwhMonthly,
    rupiahMonthly,
    rupiahAnnual,
    co2KgMonthly,
    co2KgAnnual,
    estimatedBillReductionPct,
  };
}

export interface EducationCard {
  index: string;
  title: string;
  impactMetric: string;
  summary: string;
  actionChecklist: string[];
  technicalNote: string;
}

export const EDUCATION_CARDS: EducationCard[] = [
  {
    index: '01',
    title: 'Memutus Beban Siaga (Vampire Power)',
    impactMetric: '10–15% Total Tagihan',
    summary:
      'Televisi dalam mode siaga, rice cooker yang dibiarkan pada mode penghangat seharian, dan adaptor charger yang tetap menancap di stopkontak terus menarik arus listrik meski perangkat tampak mati.',
    actionChecklist: [
      'Gunakan Smart WiFi Plug atau stopkontak dengan sakelar pemutus individual untuk klaster hiburan (TV, router, konsol).',
      'Cabut adaptor pengisi daya ponsel dan laptop segera setelah indikator baterai penuh.',
      'Matikan pemanas dispenser air pada malam hari atau atur jadwal aktif otomatis pukul 06.00–21.00.',
    ],
    technicalNote: 'Beban siaga rata-rata rumah 1.300 VA: 45W–75W kontinu (32–54 kWh/bulan).',
  },
  {
    index: '02',
    title: 'Optimasi Pendingin Ruangan (AC)',
    impactMetric: 'Hingga 20% Beban Kompresor',
    summary:
      'Pendingin ruangan menyumbang hingga 50% tagihan listrik rumah perkotaan. Penyetelan suhu terlalu rendah memaksa kompresor bekerja tanpa henti pada putaran puncak.',
    actionChecklist: [
      'Tetapkan termostat pada 24–25°C; setiap penurunan 1°C menambah konsumsi daya kompresor sekitar 6–8%.',
      'Aktifkan mode Sleep/Timer agar unit berhenti 1 jam sebelum waktu bangun tidur.',
      'Cuci filter udara setiap 2 bulan untuk menjaga kelancaran aliran udara dan efisiensi pertukaran panas evaporator.',
    ],
    technicalNote: 'AC 1 PK bersih pada 25°C mengonsumsi ~0,55 kWh/jam vs ~0,82 kWh/jam pada 18°C.',
  },
  {
    index: '03',
    title: 'Audit Pencahayaan & Sirkulasi Alami',
    impactMetric: 'Hemat 80% Daya Lampu',
    summary:
      'Lampu pijar dan lampu hemat energi lama (CFL) mengubah sebagian besar energi listrik menjadi panas berlebih, menambah beban pendingin ruangan sekaligus memboroskan kWh.',
    actionChecklist: [
      'Ganti seluruh lampu pijar/CFL dengan LED 9W berstandar flicker-free yang menghasilkan fluks cahaya 850 lumen.',
      'Manfaatkan pencahayaan alami melalui jendela dan bukaan ventilasi silang antara pukul 07.00 hingga 17.00.',
      'Pasang sensor gerak (PIR) pada area koridor, garasi, dan teras agar lampu hanya aktif saat ada pergerakan.',
    ],
    technicalNote: '1 lampu LED 9W menggantikan bohlam pijar 45W dengan umur operasi 15.000 jam.',
  },
];

export interface RenewableTabSpec {
  id: 'solar' | 'hybrid';
  tabLabel: string;
  headline: string;
  description: string;
  highlights: { label: string; value: string }[];
  suitability: string;
}

export const RENEWABLE_TABS: RenewableTabSpec[] = [
  {
    id: 'solar',
    tabLabel: 'PLTS Atap (Panel Surya)',
    headline: 'Konversi Radiasi Tropis Menjadi Listrik Mandiri',
    description:
      'Sel fotovoltaik monokristalin menangkap intensitas matahari tropis Indonesia sepanjang siang hari untuk langsung menyuplai beban rumah tangga. Sistem grid-tied maupun hybrid memangkas ketergantungan pada pasokan PLN sebesar 40–60% tanpa bagian mekanis bergerak.',
    highlights: [
      { label: 'Potensi Pangkas Tagihan', value: '40–60% / bulan' },
      { label: 'Usia Pakai Panel', value: '25 Tahun (Garansi Output)' },
      { label: 'Komponen Bergerak', value: '0 (Nol Gesekan Mekanis)' },
      { label: 'Radiasi Efektif ID', value: '4,5–5,2 kWh/m²/hari' },
    ],
    suitability:
      'Ideal untuk atap rumah tapak dengan orientasi bebas bayangan pohon atau gedung pada pukul 09.00–15.00 WIB.',
  },
  {
    id: 'hybrid',
    tabLabel: 'Energi Angin & Sistem Hybrid Surya-Angin',
    headline: 'Suplai Daya Bersih 24 Jam di Pesisir & Dataran Tinggi',
    description:
      'Turbin angin mikro sumbu vertikal (VAWT) beroperasi senyap memanfaatkan hembusan angin dari segala arah tanpa perlu mekanisme penyearah. Ketika dipadukan dalam sistem hybrid bersama panel surya dan baterai LFP, pembangkit tetap memanen energi pada malam hari maupun saat langit mendung.',
    highlights: [
      { label: 'Cakupan Operasi', value: '24 Jam (Siang + Malam)' },
      { label: 'Kecepatan Angin Awal', value: '2,5 m/s (Cut-in Rendah)' },
      { label: 'Tingkat Kebisingan', value: '< 38 dB pada 10 meter' },
      { label: 'Stabilitas Suplai', value: 'Komplementer Musim Hujan' },
    ],
    suitability:
      'Direkomendasikan untuk hunian pesisir, perbukitan, vila terpencil, atau sistem cadangan kritis bebas gangguan cuaca.',
  },
];

export interface ComparisonRow {
  parameter: string;
  solar: string;
  wind: string;
  hybrid: string;
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    parameter: 'Sumber Energi',
    solar: 'Radiasi matahari (Fotovoltaik Monokristalin)',
    wind: 'Energi kinetik angin (Turbin Mikro VAWT)',
    hybrid: 'Kombinasi Surya + Angin + Penyimpanan LFP',
  },
  {
    parameter: 'Waktu Operasi Optimal',
    solar: '08.00 – 16.00 (Puncak intensitas siang)',
    wind: '24 jam (Unggul sore, malam, dan berawan)',
    hybrid: '24 jam penuh lintas kondisi cuaca',
  },
  {
    parameter: 'Efisiensi Penghematan',
    solar: '40% – 60% tagihan bulanan rumah tangga',
    wind: '15% – 30% tambahan beban dasar (pesisir)',
    hybrid: '65% – 85% kemandirian energi terpasang',
  },
  {
    parameter: 'Skala Pemasangan',
    solar: 'Atap residensial mulai 1 kWp (6–8 m²)',
    wind: 'Tiang atap/halaman mulai 400W – 1 kW',
    hybrid: 'Sistem terpadu 1,5 kW – 5 kW residensial',
  },
  {
    parameter: 'Perawatan',
    solar: 'Pembersihan permukaan kaca panel tiap 3–6 bulan',
    wind: 'Inspeksi baut & pelumasan bearing tahunan',
    hybrid: 'Pembersihan panel berkala + cek inverter tahunan',
  },
];

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  priceIdr: number;
  formattedPrice: string;
  imagePath: string;
  imageAlt: string;
  specs: string[];
  chatPrompt: string;
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'led-ecobright-9w',
    sku: 'EB-LED-9W-4PK',
    name: 'Lampu LED EcoBright 9W (Paket 4 Unit)',
    subtitle: 'Pencahayaan Efisiensi Tinggi · E27',
    priceIdr: 145000,
    formattedPrice: 'Rp 145.000',
    imagePath: '/src/assets/images/product_led_ecobright_1796109339667.jpg',
    imageAlt: 'Empat unit Lampu LED EcoBright 9W berwarna putih matte tersusun di atas meja',
    specs: [
      'Setara 45W lampu pijar konvensional (850 lumen)',
      'Hemat daya hingga 80% dengan faktor daya > 0,9',
      'Bebas kedip (flicker-free) menjaga kenyamanan mata',
      'Umur pakai teruji 15.000 jam · Pilihan 4000K / 6500K',
    ],
    chatPrompt: 'Jelaskan spesifikasi lengkap dan perkiraan penghematan Lampu LED EcoBright 9W (Paket 4 Unit).',
  },
  {
    id: 'smart-plug-ecohome',
    sku: 'EH-PLUG-PIR-01',
    name: 'Smart WiFi Plug & Motion Sensor EcoHome',
    subtitle: 'Otomasi Beban Siaga · 16A Maks.',
    priceIdr: 189000,
    formattedPrice: 'Rp 189.000',
    imagePath: '/src/assets/images/product_smart_plug_1796109340194.jpg',
    imageAlt: 'Perangkat Smart WiFi Plug EcoHome dan sensor gerak PIR berwarna putih matte',
    specs: [
      'Monitoring konsumsi kWh & arus real-time via aplikasi',
      'Jadwal mati otomatis untuk hentikan vampire power',
      'Proteksi beban berlebih & lonjakan daya hingga 3.500W',
      'Termasuk sensor gerak PIR nirkabel jangkauan 7 meter',
    ],
    chatPrompt: 'Bagaimana cara pasang dan manfaat Smart WiFi Plug & Motion Sensor EcoHome untuk hentikan vampire power?',
  },
  {
    id: 'solar-path-ip65',
    sku: 'SP-OUT-IP65-01',
    name: 'Lampu Taman Tenaga Surya SolarPath (IP65)',
    subtitle: 'Penerangan Luar Ruang Mandiri · Nirkabel',
    priceIdr: 165000,
    formattedPrice: 'Rp 165.000',
    imagePath: '/src/assets/images/product_solar_path_1796109340237.jpg',
    imageAlt: 'Lampu taman tenaga surya SolarPath berbahan aluminium hitam anodized dengan panel surya di puncak',
    specs: [
      'Pengisian baterai surya penuh dalam 6 jam sinar matahari',
      'Menyala otomatis 10–12 jam sejak senja (sensor cahaya)',
      'Nol konsumsi listrik PLN dan bebas galian kabel tanah',
      'Bodi aluminium anodized tahan hujan & debu standar IP65',
    ],
    chatPrompt: 'Apakah Lampu Taman Tenaga Surya SolarPath (IP65) tetap menyala saat musim hujan dan bagaimana pemasangannya?',
  },
];

export const RENEWABLE_IMAGE = {
  path: '/src/assets/images/renewable_rooftop_hybrid_1796109342220.jpg',
  alt: 'Rumah modern tropis di Indonesia dilengkapi panel surya atap monokristalin dan turbin angin mikro sumbu vertikal',
};

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatNumberId(value: number, decimals = 1): string {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
