// 4. Klimalı sistemin mantık döngüsü — Senaryo A, B, C, D (proje PDF'i)
export const SCENARIOS = {
  A: {
    id: 'A',
    clock: '08:15',
    hour: 8.25,
    period: 'SABAH',
    title: 'Senaryo A (08:15)',
    subtitle: 'Çıkış Trafiği • Boşalan Daireler',
    dot: 'bg-apple-red',
    badge: 'Senaryo A • İşe/Okula Çıkış & Eco-Standby (08:15)',
    residents: 48,
    queueCars: 18,
    congestion: 85,
    defaultSeason: 'winter',
    parkingTargetFullRatio: 0.3,
    narrative: (
      <>
        <strong>Senaryo A (Sabah 08:15):</strong> Site çıkış kapısında araç kuyrukları oluşur (Kırmızı), rölanti
        egzozu tavan yapar. 60 dairenin <strong>~%75'i boşalır</strong>; boş dairelerde klima ve ısıtıcılar{' '}
        <strong>Eco-Standby</strong> moduna geçer. Kışın ısıtma yalnızca temel konfor koruma (18°C) seviyesinde
        çalışır.
      </>
    ),
  },
  B: {
    id: 'B',
    clock: '13:30',
    hour: 13.5,
    period: 'ÖĞLE',
    title: 'Senaryo B (13:30)',
    subtitle: 'Durağan Trafik • Güneş/Klima Yükü',
    dot: 'bg-apple-green',
    badge: 'Senaryo B • Durağan Trafik & Güney Cephe Soğutma Yükü (13:30)',
    residents: 55,
    queueCars: 2,
    congestion: 8,
    defaultSeason: 'summer',
    parkingTargetFullRatio: 0.3,
    narrative: (
      <>
        <strong>Senaryo B (Öğle 13:30):</strong> Trafik normale döner (Yeşil). Yazın güney cepheli dairelerde
        yüksek güneş ışınımı ve evdeki ~55 sakinin vücut ısısı iç sıcaklığı yükseltir. Dış hava 32°C'nin
        üzerinde olduğundan sistem <strong>"Pencereleri Kapalı Tutun – Klimalar Aktif (24°C Eko-Mod)"</strong>{' '}
        uyarısı verir ve toplam kompresör yükünü hesaplar.
      </>
    ),
  },
  C: {
    id: 'C',
    clock: '18:30',
    hour: 18.5,
    period: 'AKŞAM',
    title: 'Senaryo C (18:30)',
    subtitle: 'Eve Dönüş • Maksimum Yük',
    dot: 'bg-apple-red',
    badge: 'Senaryo C • Eve Dönüş Pik Saati & Maksimum Klima/Elektrik Yükü (18:30)',
    residents: 195,
    queueCars: 22,
    congestion: 92,
    defaultSeason: 'summer',
    parkingTargetFullRatio: 0.86,
    narrative: (
      <>
        <strong>Senaryo C (Akşam 18:30):</strong> Giriş nizamiyesinde tekrar kuyruk (Kırmızı) ve yüksek egzoz
        oluşur. Dairelerin <strong>%95–100'ü dolar (~195 sakin)</strong>; aydınlatma, mutfak cihazları ve
        iklimlendirme aynı anda devreye girer. Yolu gören <strong>A Blok alt kat</strong> dairelerinde sistem{' '}
        <strong>"Pencereleri Açmayın – Klima İç Sirkülasyon Modu Aktif"</strong> uyarısı üretir.
      </>
    ),
  },
  D: {
    id: 'D',
    clock: '23:30',
    hour: 23.5,
    period: 'GECE',
    title: 'Senaryo D (23:30)',
    subtitle: 'Gece Serinletme • Free-Cooling',
    dot: 'bg-apple-blue',
    badge: 'Senaryo D • Gece Termal Denge & Doğal Serinletme (23:30)',
    residents: 190,
    queueCars: 0,
    congestion: 0,
    defaultSeason: 'summer',
    parkingTargetFullRatio: 0.92,
    narrative: (
      <>
        <strong>Senaryo D (Gece 23:30):</strong> Trafik sıfırlanır (Yeşil), hava kirliliği dağılır ve dış sıcaklık
        22°C'nin altına düşer. Sistem yaz gecelerinde{' '}
        <strong>"Klima Kompresörlerini Durdurun – Pencereleri %50 Açın"</strong> bildirimi gönderir; 60 daire
        genelinde klima kaynaklı gece elektrik tüketimi sıfırlanır.
      </>
    ),
  },
}

export const SCENARIO_KEYS = ['A', 'B', 'C', 'D']
