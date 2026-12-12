// 4. Klimalı sistemin mantık döngüsü — Senaryo A, B, C, D
// Sakin, trafik ve sıcaklık değerleri Excel "4_Ozet_ve_Grafikler" sayfasından (Yozgat).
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
    defaultSeason: 'winter',
    parkingTargetFullRatio: 0.3,
    narrative: (
      <>
        <strong>Senaryo A (Sabah 08:15):</strong> Nizamiyede 48 çıkış + 6 giriş aracıyla kuyruk oluşur (Kırmızı),
        rölanti egzozu 2.052 g/dk'ya çıkar. Dairelerin <strong>%75'i boşalır (45 daire, 48 sakin)</strong>; boş
        dairelerde ısıtıcılar <strong>Eco-Standby (18°C)</strong> moduna geçer. Yozgat'ta dış hava −2,0°C iken
        eko-mod tek başına 29,7 kW ısı tasarrufu sağlar.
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
    residents: 58,
    defaultSeason: 'summer',
    parkingTargetFullRatio: 0.3,
    narrative: (
      <>
        <strong>Senaryo B (Öğle 13:30):</strong> Trafik normale döner (Yeşil). Yozgat Temmuz öğlesinde dış hava
        31,4°C'ye, güneş kazancı 72,7 kW zirvesine ulaşır; evdeki 58 sakinin vücut ısısı yükü artırır. Dış hava
        25°C'nin üzerinde olduğundan sistem{' '}
        <strong>"Pencereleri Kapalı Tutun – Klimalar Aktif (24°C Eko-Mod)"</strong> uyarısı verir ve toplam
        kompresör yükünü hesaplar.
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
    residents: 182,
    defaultSeason: 'summer',
    parkingTargetFullRatio: 0.86,
    narrative: (
      <>
        <strong>Senaryo C (Akşam 18:30):</strong> Giriş nizamiyesinde 56 araçlık kuyruk (Kırmızı) ve günün en
        yüksek egzozu oluşur. Dairelerin <strong>%95'i dolar (182 sakin)</strong>; aydınlatma, mutfak cihazları
        ve iklimlendirme aynı anda devreye girer. Yol/egzoz skoru yüksek <strong>A Blok alt kat</strong> ve{' '}
        <strong>C Blok güney</strong> dairelerinde sistem{' '}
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
    residents: 192,
    defaultSeason: 'summer',
    parkingTargetFullRatio: 0.92,
    narrative: (
      <>
        <strong>Senaryo D (Gece 23:30):</strong> Trafik neredeyse sıfırlanır (Yeşil), hava kirliliği dağılır ve
        Yozgat'ta dış sıcaklık 18,2°C'ye düşer. Sistem yaz gecelerinde{' '}
        <strong>"Klima Kompresörlerini Durdurun – Pencereleri %50 Açın"</strong> bildirimi gönderir; 60 daire
        genelinde klima kaynaklı gece elektrik tüketimi sıfırlanır.
      </>
    ),
  },
}

export const SCENARIO_KEYS = ['A', 'B', 'C', 'D']
