interface KnowledgeEntry {
  keywords: string[];
  answer: string;
}

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    keywords: ['plts', '1300', 'kapasitas', 'panel surya', 'atap', 'hitung'],
    answer: [
      'Untuk rumah daya 1.300 VA (konsumsi rata-rata 180–240 kWh/bulan atau ~6–8 kWh/hari), kapasitas PLTS Atap yang paling proporsional adalah sistem 1 kWp hingga 1,3 kWp.',
      '• Estimasi produksi: 1 kWp di iklim tropis Indonesia (rata-rata 4,5 jam puncak matahari efektif) menghasilkan sekitar 3,8–4,2 kWh/hari atau ~120 kWh/bulan.',
      '• Kebutuhan ruang atap: sekitar 5–6 m² (misal 2–3 modul panel 450–550 Wp).',
      '• Penghematan tagihan: memangkas 45%–55% tagihan bulanan PLN pada pemakaian siang hari.',
    ].join('\n\n'),
  },
  {
    keywords: ['vampire', 'siaga', 'standby', 'hentikan', 'colok'],
    answer: [
      'Vampire power (beban siaga) adalah daya listrik yang terus ditarik perangkat elektronik meski dalam kondisi mati (standby), seperti TV LED, dispenser air, set-top box, rice cooker mode penghangat, dan adaptor charger yang tetap tercolok.',
      '• Kontribusi pemborosan: mencapai 10%–15% dari total tagihan listrik bulanan rumah tangga.',
      '• Cara menghentikannya:\n1. Pasang Smart WiFi Plug EcoHome dengan jadwal mati otomatis malam hari (23.00–05.30).\n2. Gunakan stopkontak bersakelar terpisah untuk perangkat hiburan.\n3. Cabut charger segera setelah indikator penuh.',
    ].join('\n\n'),
  },
  {
    keywords: ['ecobright', 'led', 'lampu biasa', 'beda', 'pijar', 'cfl'],
    answer: [
      'Perbedaan utama Lampu LED EcoBright 9W dibandingkan bohlam pijar atau lampu CFL konvensional terletak pada efisiensi konversi dan kualitas cahaya:',
      '• Efisiensi Daya: Konsumsi hanya 9 Watt namun menghasilkan terang 850 lumen (setara lampu pijar 45W — hemat listrik 80%).',
      '• Driver Flicker-Free: Tidak menghasilkan kedipan mikro (flicker) yang memicu lelah mata saat bekerja atau belajar.',
      '• Panas Rendah & Umur Panjang: Emisi panas jauh lebih rendah sehingga tidak membebani AC, dengan usia pakai hingga 15.000 jam (~6–8 tahun pemakaian normal).',
    ].join('\n\n'),
  },
  {
    keywords: ['smart', 'wifi', 'plug', 'pasang', 'ecohome', 'sensor', 'instalasi'],
    answer: [
      'Pemasangan Smart WiFi Plug & Motion Sensor EcoHome dirancang tanpa ubah kabel dinding (plug-and-play):',
      '1. Tancapkan unit Smart WiFi Plug ke stopkontak dinding standar, lalu hubungkan perangkat sasaran (TV, dispenser, atau AC portabel hingga 16A/3.500W).',
      '2. Buka aplikasi pendamping melalui WiFi 2.4 GHz rumah Anda dan lakukan pairing dalam < 60 detik.',
      '3. Aktifkan pemantauan kWh real-time serta atur jadwal mati otomatis atau kaitkan pemicu dengan Motion Sensor PIR.',
    ].join('\n\n'),
  },
  {
    keywords: ['solarpath', 'taman', 'ip65', 'hujan', 'luar', 'outdoor'],
    answer: [
      'Lampu Taman Tenaga Surya SolarPath (IP65) bekerja 100% mandiri tanpa kabel PLN:',
      '• Pengisian Daya: Panel surya monokristalin di bagian puncak mengisi baterai internal penuh dalam 6 jam sinar matahari.',
      '• Durasi Nyala: Sensor senja menyalakan lampu otomatis selama 10–12 jam sepanjang malam, dengan cadangan daya hingga 2 hari saat cuaca mendung.',
      '• Ketahanan Cuaca: Sertifikasi IP65 melindungi komponen dari hujan lebat dan debu luar ruang.',
    ].join('\n\n'),
  },
  {
    keywords: ['ac', 'pendingin', 'suhu', 'kompresor', 'filter'],
    answer: [
      'Untuk menghemat listrik AC hingga 20% tanpa mengorbankan kenyamanan:',
      '• Setel suhu pada 24–25°C (setiap derajat lebih dingin menaikkan beban kompresor 6–8%).',
      '• Gunakan mode Timer/Sleep agar unit mati otomatis 1 jam sebelum bangun.',
      '• Bersihkan filter debu setiap 2 bulan agar sirkulasi udara evaporator tetap lancar.',
    ].join('\n\n'),
  },
  {
    keywords: ['angin', 'turbin', 'hybrid', 'surya-angin'],
    answer: [
      'Sistem Hybrid Surya-Angin menggabungkan panel surya atap (produktif pukul 08.00–16.00) dengan turbin angin mikro sumbu vertikal yang mampu memanen hembusan angin dari segala arah pada malam hari dan cuaca mendung.',
      'Kombinasi ini sangat cocok untuk kawasan pesisir, dataran tinggi, atau rumah yang membutuhkan suplai energi bersih 24 jam penuh.',
    ].join('\n\n'),
  },
];

export function getLocalFaqResponse(query: string): string {
  const normalized = query.toLowerCase();

  let bestMatch: KnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_BASE) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw)) {
        score += kw.length > 5 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  if (bestMatch && bestScore > 0) {
    return bestMatch.answer;
  }

  return [
    'Terima kasih atas pertanyaan teknis Anda. Berikut ringkasan panduan cepat dari ENERGI BERSIH // LAB:',
    '• Simulasi Penghematan: Gunakan kalkulator audit di bagian atas halaman untuk menghitung potensi hemat kWh dan Rupiah berdasarkan tarif PLN (1.300 / 2.200 / 3.500+ VA).',
    '• Efisiensi Harian: Fokus pada 3 langkah utama — hentikan beban siaga (vampire power), setel AC di 24–25°C, dan beralih ke LED 9W.',
    '• Konsultasi Spesifik: Pilih salah satu chip pertanyaan di bawah atau tanyakan mengenai PLTS Atap, Lampu LED EcoBright, Smart WiFi Plug EcoHome, maupun SolarPath IP65.',
  ].join('\n\n');
}
