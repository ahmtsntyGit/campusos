// Akıllı Konut Sitesi — Termodinamik, klima & trafik formül motoru
// (Makine Müh. formülleri + ŞBP senaryo verisi → Bilgisayar Müh. simülasyonu)
// Tüm değerler saf fonksiyonla hesaplanır; arayüz sadece sonucu gösterir.

/* ------------------------------------------------------------------ */
/* 5. Site ölçeği ve mühendislik referans parametreleri (proje PDF'i)   */
/* ------------------------------------------------------------------ */
export const SITE = {
  blocks: ['A', 'B', 'C'],
  floors: 5,
  flatsPerFloor: 4,
  flats: 60, // 3 Blok × 5 Kat × 4 Daire
  flatAreaM2: 110, // toplam 6.600 m² net alan
  personsPerFlat: 3.2,
  capacity: 192, // ~192 sakin
  carsPerFlat: 1.1,
  cars: 66, // ~66 site aracı
}

export const SEASONS = {
  winter: { key: 'winter', label: 'Kış', indoorTarget: 21 },
  summer: { key: 'summer', label: 'Yaz', indoorTarget: 24 },
}

export const PARAMS = {
  wattPerPerson: 100, // 70 W duyulur + 30 W gizli ısı
  avgDeviceWattPerFlat: 250, // ev cihazı + aydınlatma ortalaması
  winterTarget: 21, // °C
  summerTarget: 24, // °C (Eko-Mod)
  ecoStandbyWinter: 18, // °C — boş dairede temel konfor koruma
  naturalVentMin: 18, // °C dış sıcaklık
  naturalVentMax: 25, // °C dış sıcaklık
  freeCoolingMax: 22, // °C — gece serinletme eşiği
  cop: 3.2, // split/inverter klima
  co2GramPerIdleCarMin: 38, // g CO₂ / dakika / rölantideki araç
  uaKwPerK: 13.2, // 6.600 m² × ~2 W/m²K bina ısı kayıp katsayısı
  solarPeakKw: 48, // güney cephe pik güneş kazancı (yaz)
  acUnitKw: 2.6, // daire başı split klima soğutma kapasitesi
}

export const AC_CAPACITY_KW = +(SITE.flats * PARAMS.acUnitKw).toFixed(1) // 156 kW

/* ------------------------------------------------------------------ */
/* Saatlik ŞBP veri seti (24 saat)                                     */
/* ------------------------------------------------------------------ */
// Evde bulunan sakin oranı (0–1): sabah boşalır, akşam tam doluluğa ulaşır
export const OCCUPANCY_PROFILE = [
  1, 1, 1, 1, 1, 1, 0.98, 0.8, 0.3, 0.27, 0.28, 0.3, 0.32, 0.29, 0.28, 0.3, 0.35, 0.55, 0.85, 0.97, 1, 1, 1, 1,
]
// Nizamiye kapısında rölantide bekleyen araç sayısı
export const QUEUE_PROFILE = [0, 0, 0, 0, 0, 0, 1, 6, 18, 7, 2, 2, 2, 2, 2, 2, 3, 8, 22, 12, 4, 2, 1, 0]

// Dış sıcaklık: 14:00'te maksimum, 02:00'de minimum olan günlük eğri
export function outdoorTemp(hour, season) {
  const { mean, amp } = season === 'summer' ? { mean: 27, amp: 7 } : { mean: 3.5, amp: 4.5 }
  return +(mean + amp * Math.cos(((hour - 14) / 24) * 2 * Math.PI)).toFixed(1)
}

// Güney cephe güneş ışınımı faktörü (0–1)
export function solarFactor(hour) {
  if (hour < 6 || hour > 20) return 0
  return Math.max(0, Math.sin((Math.PI * (hour - 6)) / 14))
}

// Yapay aydınlatma ihtiyacı (gün ışığı arttıkça azalır)
function lightFactor(hour) {
  if (hour < 6) return 0.1
  if (hour >= 22) return 0.5
  return 1 - 0.85 * solarFactor(hour)
}

export function trafficLevel(congestion) {
  if (congestion > 65) return { key: 'red', label: 'Kırmızı', color: '#FF3B30' }
  if (congestion >= 35) return { key: 'yellow', label: 'Sarı', color: '#FFCC00' }
  return { key: 'green', label: 'Yeşil', color: '#34C759' }
}

/* ------------------------------------------------------------------ */
/* 60 daire                                                            */
/* ------------------------------------------------------------------ */
// A-01 … C-20: her blokta kat başına 4 daire; 1-2 güney, 3-4 kuzey cephe
export const FLATS = SITE.blocks.flatMap((block) =>
  Array.from({ length: SITE.floors * SITE.flatsPerFloor }, (_, i) => {
    const no = i + 1
    const floor = Math.ceil(no / SITE.flatsPerFloor)
    const pos = ((no - 1) % SITE.flatsPerFloor) + 1
    return {
      id: `${block}-${String(no).padStart(2, '0')}`,
      block,
      no,
      floor,
      facade: pos <= 2 ? 'Güney' : 'Kuzey',
      // Giriş yoluna bakan A Blok alt kat (1-2. kat) daireleri
      roadSide: block === 'A' && floor <= 2,
    }
  }),
)
// Dairelerin doluluk sırası (deterministik dağılım)
const OCCUPANCY_ORDER = FLATS.map((f, i) => ({ i, k: (i * 23) % SITE.flats }))
  .sort((a, b) => a.k - b.k)
  .map((x) => x.i)

/* ------------------------------------------------------------------ */
/* Ana simülasyon                                                      */
/* ------------------------------------------------------------------ */
export function computeSimulation({ residents, hour, season, queueCars, congestion }) {
  const isSummer = season === 'summer'
  const tOut = outdoorTemp(hour, season)
  const solar = solarFactor(hour)

  // 1. Doluluk
  const occupiedFlats = residents <= 0 ? 0 : Math.min(SITE.flats, Math.max(1, Math.round(residents / SITE.personsPerFlat)))
  const occRatio = occupiedFlats / SITE.flats
  const perFlatBase = occupiedFlats ? Math.floor(residents / occupiedFlats) : 0
  const perFlatExtra = occupiedFlats ? residents % occupiedFlats : 0

  // 2. Trafik & egzoz (nizamiye kapısı)
  const traffic = trafficLevel(congestion)
  const trafficHigh = traffic.key === 'red'
  const exhaustGPerMin = queueCars * PARAMS.co2GramPerIdleCarMin
  const exhaustKgPerHour = +((exhaustGPerMin * 60) / 1000).toFixed(1)
  const idleFuelL = +(exhaustKgPerHour / 2.31).toFixed(1) // 2,31 kg CO₂ / L benzin
  const queueMeters = Math.round(queueCars * 6.5)
  const waitMinutes = +(queueCars * 0.45).toFixed(1)

  // 3. Elektrik: aydınlatma + ev cihazları
  const lightingKw = +(SITE.flats * (0.012 + 0.09 * occRatio * lightFactor(hour))).toFixed(1)
  const deviceKw = +(SITE.flats * (0.07 + 0.15 * occRatio)).toFixed(1)

  // 4. İç ısı kazancı (N × 100 W + cihaz/aydınlatma)
  const bodyHeatKw = +((residents * PARAMS.wattPerPerson) / 1000).toFixed(1)
  const internalGainKw = +(bodyHeatKw + lightingKw + deviceKw).toFixed(1)

  // 5. Hibrit karar: Klima vs. Doğal Havalandırma
  const ventRangeOk = tOut >= PARAMS.naturalVentMin && tOut <= PARAMS.naturalVentMax
  const naturalAllowed = ventRangeOk && !trafficHigh
  let siteMode
  if (!isSummer) siteMode = 'heating'
  else if (naturalAllowed && tOut <= PARAMS.freeCoolingMax) siteMode = 'free'
  else if (naturalAllowed) siteMode = 'natural'
  else siteMode = 'ac-eco'

  // 6. Kış ısıtma ihtiyacı / tasarrufu (kombi / merkezi kalorifer)
  const ecoTarget = PARAMS.ecoStandbyWinter + (PARAMS.winterTarget - PARAMS.ecoStandbyWinter) * occRatio
  const heatingBaselineKw = isSummer ? 0 : +(PARAMS.uaKwPerK * Math.max(0, PARAMS.winterTarget - tOut)).toFixed(1)
  const heatingGrossKw = isSummer ? 0 : PARAMS.uaKwPerK * Math.max(0, ecoTarget - tOut)
  const heatingNetKw = isSummer ? 0 : +Math.max(0, heatingGrossKw - internalGainKw).toFixed(1)
  const heatingSavingKw = +(heatingBaselineKw - heatingNetKw).toFixed(1)
  const heatingSavingPercent = heatingBaselineKw ? Math.round((heatingSavingKw / heatingBaselineKw) * 100) : 0
  const ecoSavingKw = isSummer ? 0 : +(heatingBaselineKw - PARAMS.uaKwPerK * Math.max(0, ecoTarget - tOut)).toFixed(1)
  const gasM3PerHour = +(heatingNetKw / (9.59 * 0.93)).toFixed(1) // doğalgaz alt ısıl değeri × kombi verimi

  // 7. Yaz klima soğutma yükü (COP ≈ 3,2)
  let acCoolingKw = 0
  if (isSummer && siteMode === 'ac-eco') {
    const envelope = PARAMS.uaKwPerK * Math.max(0, tOut - PARAMS.summerTarget)
    const solarGain = PARAMS.solarPeakKw * solar
    const activeFactor = 0.25 + 0.75 * occRatio // boş daireler Eco-Standby
    acCoolingKw = Math.min(AC_CAPACITY_KW, (envelope + solarGain) * activeFactor + internalGainKw)
  }
  acCoolingKw = +acCoolingKw.toFixed(1)
  const acElectricKw = +(acCoolingKw / PARAMS.cop).toFixed(1)
  const acCapacityPercent = Math.round((acCoolingKw / AC_CAPACITY_KW) * 100)

  const electricKw = +(acElectricKw + lightingKw + deviceKw).toFixed(1)

  // 8. Daire bazlı durum
  const occupiedSet = new Set(OCCUPANCY_ORDER.slice(0, occupiedFlats))
  let occIdx = 0
  const flats = FLATS.map((f, i) => {
    const occupied = occupiedSet.has(i)
    const occupants = occupied ? perFlatBase + (occIdx++ < perFlatExtra ? 1 : 0) : 0
    let mode
    if (!occupied) mode = 'standby'
    else if (f.roadSide && trafficHigh) mode = 'recirc'
    else mode = siteMode
    const southBoost = isSummer && f.facade === 'Güney' ? 0.6 * solar : 0
    let temp
    if (mode === 'standby') temp = isSummer ? Math.min(28, tOut) : PARAMS.ecoStandbyWinter
    else if (mode === 'heating') temp = PARAMS.winterTarget
    else if (mode === 'free') temp = +(tOut + 1.5).toFixed(1)
    else if (mode === 'natural') temp = +(tOut + 1 + southBoost).toFixed(1)
    else temp = isSummer ? PARAMS.summerTarget : PARAMS.winterTarget // ac-eco / recirc
    return { ...f, occupied, occupants, mode, temp: +(+temp).toFixed(1) }
  })
  const recircFlats = flats.filter((f) => f.mode === 'recirc').length

  // 9. Pencere açıklığı & iç CO₂
  const windowPercent = { free: 50, natural: 30 }[siteMode] ?? 0
  const ppf = occupiedFlats ? residents / occupiedFlats : 0
  const co2ppm = occupiedFlats ? Math.round(windowPercent ? 500 + 25 * ppf : 600 + 90 * ppf) : 450
  const avgIndoorTemp = +(flats.reduce((s, f) => s + f.temp, 0) / flats.length).toFixed(1)

  return {
    residents,
    hour,
    season,
    isSummer,
    tOut,
    solar,
    occupiedFlats,
    occRatio,
    occupancyPercent: Math.round(occRatio * 100),
    traffic,
    trafficHigh,
    queueCars,
    congestion,
    exhaustGPerMin,
    exhaustKgPerHour,
    idleFuelL,
    queueMeters,
    waitMinutes,
    lightingKw,
    deviceKw,
    bodyHeatKw,
    internalGainKw,
    siteMode,
    naturalAllowed,
    ventRangeOk,
    windowPercent,
    co2ppm,
    avgIndoorTemp,
    heatingBaselineKw,
    heatingNetKw,
    heatingSavingKw,
    heatingSavingPercent,
    ecoSavingKw,
    gasM3PerHour,
    acCoolingKw,
    acElectricKw,
    acCapacityPercent,
    electricKw,
    flats,
    recircFlats,
  }
}

// Saatlik veri setinden 24 saatlik profil (grafik için)
export function computeDailyProfile(season) {
  return Array.from({ length: 24 }, (_, h) => {
    const queueCars = QUEUE_PROFILE[h]
    const sim = computeSimulation({
      residents: Math.round(OCCUPANCY_PROFILE[h] * SITE.capacity),
      hour: h,
      season,
      queueCars,
      congestion: Math.min(95, Math.round(queueCars * 4.2)),
    })
    return {
      hour: h,
      residents: sim.residents,
      tOut: sim.tOut,
      acElectricKw: sim.acElectricKw,
      lightingKw: sim.lightingKw,
      deviceKw: sim.deviceKw,
      electricKw: sim.electricKw,
      heatingNetKw: sim.heatingNetKw,
    }
  })
}
