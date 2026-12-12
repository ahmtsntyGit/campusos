// Akıllı Konut Sitesi — Termodinamik, klima & trafik formül motoru
// Kaynak: "Yozgat_Akilli_Konut_Sitesi_Makine_Muh_Analizi-v3.xlsx"
//   1_Parametreler_ve_Denklemler  → SITE, PARAMS
//   2_Yozgat_24Saat_Simulasyon    → HOURLY (MGM Yozgat saatlik profil)
//   3_60_Daire_Cephe_Analizi      → FLAT_SPECS / FLATS
// Tüm değerler saf fonksiyonla hesaplanır; arayüz sadece sonucu gösterir.

/* ------------------------------------------------------------------ */
/* 1. Site ölçeği ve mühendislik parametreleri (Excel sayfa 1)          */
/* ------------------------------------------------------------------ */
export const SITE = {
  blocks: ['A', 'B', 'C'], // N_blok = 3 (simetrik kelebek tipi yerleşim)
  floors: 5, // N_kat = 5 (Zemin + 4 normal kat)
  flatsPerFloor: 4,
  flats: 60, // D_toplam = 4 × 5 × 3
  flatAreaM2: 110, // A_daire (toplam 6.600 m²)
  personsPerFlat: 3.2, // n_kişi
  capacity: 192, // 60 × 3,2 tam doluluk sakini
  altitudeM: 1301, // Yozgat rakımı
}

export const SEASONS = {
  winter: { key: 'winter', label: 'Kış', indoorTarget: 21 },
  summer: { key: 'summer', label: 'Yaz', indoorTarget: 24 },
}

export const PARAMS = {
  wattPerPerson: 100, // q_insan: 70 W duyulur + 30 W gizli
  lightingKwPerOccupiedFlat: 0.075, // P_ayd_dolu
  deviceKwPerOccupiedFlat: 0.25, // P_cih_dolu
  standbyKwPerEmptyFlat: 0.03, // P_cih_bos
  uaKwPerKPerFlat: 0.22, // UA_daire (TS 825 3. bölge, 2,0 W/m²K × 110 m²)
  uaKwPerK: 13.2, // UA_toplam = 60 × 0,22
  winterTarget: 21, // T_ic_kis
  ecoStandbyWinter: 18, // T_eco_kis
  summerTarget: 24, // T_ic_yaz (Eko-Mod)
  naturalVentMax: 25, // T_nat_max
  naturalVentMin: 18, // T_nat_min
  naturalVentMaxCars: 10, // pencere açma için nizamiyede en fazla 10 rölanti araç
  exhaustCars: 20, // 20 aracın üzeri: egzoz nedeniyle pencere kapalı
  freeCoolingMax: 22, // °C — gece serinletme (pencere %50) etiketi için site eşiği
  cop: 3.2, // COP
  acUnitKw: 2.6, // daire başı ~9.000 BTU/h
  gasLhvKwhPerM3: 9.59, // H_u (8.250 kcal/m³)
  boilerEfficiency: 0.93, // eta_kazan
  co2GramPerIdleCarMin: 38, // EF_CO2
  solarPeakKw: 72.7, // Q_sol_pik (684 m² pencere, Temmuz zirvesi)
  winterDesignTemp: -1.9, // MGM Yozgat Ocak ortalaması
  summerPeakTemp: 31.5, // Yozgat sıcak dalga zirvesi
}

export const AC_CAPACITY_KW = +(SITE.flats * PARAMS.acUnitKw).toFixed(1) // Q_klima_kap = 156 kW
const GAS_KWH_PER_M3 = PARAMS.gasLhvKwhPerM3 * PARAMS.boilerEfficiency // ≈ 8,92 kWh ısı / m³

/* ------------------------------------------------------------------ */
/* 2. Yozgat 24 saatlik veri seti (Excel sayfa 2, girdi sütunları)      */
/* ------------------------------------------------------------------ */
// [dönem, doluluk, çıkış kuyruğu, giriş kuyruğu, bekleme dk, T_dış kış, T_dış yaz, güneş kazancı kW]
const HOURLY_ROWS = [
  ['Gece Termal Denge', 1, 0, 0, 0, -5.2, 17.8, 0],
  ['Gece Termal Denge', 1, 0, 0, 0, -5.8, 17.0, 0],
  ['Gece Termal Denge', 1, 0, 0, 0, -6.2, 16.3, 0],
  ['Gece Termal Denge', 1, 0, 0, 0, -6.5, 15.8, 0],
  ['Gece Termal Denge', 1, 0, 0, 0, -6.3, 16.2, 0],
  ['Sabah Erken', 0.98, 2, 0, 0.5, -5.8, 17.5, 0],
  ['Sabah Hazırlık', 0.9, 8, 2, 1.2, -4.8, 19.6, 2.2],
  ['Sabah Pik Çıkış (07:30+)', 0.55, 38, 4, 4.5, -3.5, 21.8, 7.3],
  ['Sabah Pik Çıkış (08:15 Zirve)', 0.25, 48, 6, 5.5, -2.0, 24.2, 13.1],
  ['Gündüz Düşük Doluluk', 0.25, 10, 4, 1.5, -0.5, 26.4, 27.6],
  ['Gündüz Düşük Doluluk', 0.28, 4, 3, 0.8, 0.8, 28.2, 45.1],
  ['Gündüz Düşük Doluluk', 0.3, 3, 4, 0.8, 1.8, 29.8, 61.1],
  ['Öğle Arası', 0.32, 6, 6, 1.0, 2.5, 30.8, 69.8],
  ['Öğle Güneş & Klima Zirvesi', 0.3, 4, 4, 0.8, 2.8, 31.4, 72.7],
  ['Öğleden Sonra', 0.3, 3, 5, 0.8, 2.6, 31.5, 66.9],
  ['Okul Dönüşü Başlangıcı', 0.45, 5, 14, 1.8, 1.8, 30.6, 52.3],
  ['Erken İş Dönüşü', 0.6, 6, 22, 2.5, 0.5, 29.2, 32.7],
  ['Akşam Pik Dönüş (17:30+)', 0.85, 8, 46, 5.0, -0.8, 27.4, 13.1],
  ['Akşam Pik Dönüş (18:30 Zirve)', 0.95, 6, 56, 6.0, -1.8, 25.4, 2.2],
  ['Akşam Pik Sonu (19:30)', 0.98, 4, 24, 3.2, -2.6, 23.4, 0],
  ['Akşam Tam Doluluk', 1, 3, 8, 1.2, -3.3, 21.6, 0],
  ['Akşam Tam Doluluk', 1, 2, 4, 0.8, -3.9, 20.2, 0],
  ['Gece Dinlenme', 1, 1, 2, 0.5, -4.4, 19.0, 0],
  ['Gece Free-Cooling (23:30)', 1, 0, 1, 0, -4.8, 18.2, 0],
]

export const HOURLY = HOURLY_ROWS.map(([period, occupancy, queueOut, queueIn, waitMinutes, tWinter, tSummer, solarKw], hour) => ({
  hour,
  period,
  occupancy,
  queueOut,
  queueIn,
  queueCars: queueOut + queueIn,
  waitMinutes,
  tWinter,
  tSummer,
  solarKw,
}))

// Günün en yoğun nizamiye saati (18:00, 62 araç) darboğaz indeksinin %100'ü kabul edilir
const PEAK_QUEUE = Math.max(...HOURLY.map((h) => h.queueCars))

export const hourRow = (hour) => HOURLY[((Math.floor(hour) % 24) + 24) % 24]

export function outdoorTemp(hour, season) {
  const row = hourRow(hour)
  return season === 'summer' ? row.tSummer : row.tWinter
}

// Güneş kazancı oranı (0–1): Yozgat Temmuz saatlik kazancı / zirve
export function solarFactor(hour) {
  return hourRow(hour).solarKw / PARAMS.solarPeakKw
}

// Excel hibrit karar kuralı ile aynı eşikler (rölantideki araç sayısına göre)
export function trafficLevel(cars) {
  if (cars > PARAMS.exhaustCars) return { key: 'red', label: 'Kırmızı', color: '#FF3B30' }
  if (cars > PARAMS.naturalVentMaxCars) return { key: 'yellow', label: 'Sarı', color: '#FFCC00' }
  return { key: 'green', label: 'Yeşil', color: '#34C759' }
}

/* ------------------------------------------------------------------ */
/* 3. 60 daire cephe matrisi (Excel sayfa 3)                           */
/* ------------------------------------------------------------------ */
// Kat planındaki daire konumu (D1–D4): bakı yönü, pencere alanı, güneş katsayısı, sakin kapasitesi
export const FLAT_SPECS = {
  1: { facade: 'Kuzey-Batı', secondary: 'Batı (Balkon)', windowM2: 10.8, fSolar: 0.75, capacity: 3 },
  2: { facade: 'Kuzey-Doğu', secondary: 'Doğu (Balkon)', windowM2: 10.8, fSolar: 0.85, capacity: 3 },
  3: { facade: 'Güney-Batı', secondary: 'Batı (Balkon)', windowM2: 12, fSolar: 1.25, capacity: 4 },
  4: { facade: 'Güney-Doğu', secondary: 'Doğu (Balkon)', windowM2: 12, fSolar: 1.35, capacity: 3 },
}

// Yol/egzoz skoru (1–5): [blok][kat 0–4][D1–D4]
const EXHAUST_SCORE = {
  A: [[4, 5, 4, 5], [4, 5, 4, 5], [4, 4, 4, 4], [3, 3, 3, 3], [3, 3, 3, 3]],
  B: [[3, 3, 2, 2], [3, 3, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2]],
  C: [[3, 3, 4, 4], [3, 3, 4, 4], [3, 3, 3, 3], [2, 2, 2, 2], [2, 2, 2, 2]],
}
// Skoru 4 ve üzeri daireler giriş yolu egzozuna maruz kabul edilir
const ROAD_SIDE_SCORE = 4

export const floorLabel = (floor) => (floor === 1 ? 'Zemin Kat' : `${floor - 1}. Kat`)

// A-01 … C-20: kat başına 4 daire; floor 1 = Zemin Kat, pos 1–4 = D1–D4
export const FLATS = SITE.blocks.flatMap((block) =>
  Array.from({ length: SITE.floors * SITE.flatsPerFloor }, (_, i) => {
    const no = i + 1
    const floor = Math.ceil(no / SITE.flatsPerFloor)
    const pos = ((no - 1) % SITE.flatsPerFloor) + 1
    const spec = FLAT_SPECS[pos]
    const exhaustScore = EXHAUST_SCORE[block][floor - 1][pos - 1]
    return {
      id: `${block}-${String(no).padStart(2, '0')}`,
      code: `${block}-K${floor - 1}-D${pos}`, // Excel daire kimliği
      block,
      no,
      floor,
      pos,
      ...spec,
      south: spec.facade.startsWith('Güney'),
      exhaustScore,
      roadSide: exhaustScore >= ROAD_SIDE_SCORE,
    }
  }),
)
// Dairelerin doluluk sırası (deterministik dağılım)
const OCCUPANCY_ORDER = FLATS.map((f, i) => ({ i, k: (i * 23) % SITE.flats }))
  .sort((a, b) => a.k - b.k)
  .map((x) => x.i)

/* ------------------------------------------------------------------ */
/* 4. Ana simülasyon (Excel sayfa 2 formülleri)                        */
/* ------------------------------------------------------------------ */
export function computeSimulation({ residents, hour, season }) {
  const isSummer = season === 'summer'
  const row = hourRow(hour)
  const tOut = isSummer ? row.tSummer : row.tWinter
  const solar = row.solarKw / PARAMS.solarPeakKw

  // 1. Doluluk: F = YUVARLA(N / 3,2), G = 60 − F
  const occupiedFlats = residents <= 0 ? 0 : Math.min(SITE.flats, Math.max(1, Math.round(residents / SITE.personsPerFlat)))
  const emptyFlats = SITE.flats - occupiedFlats
  const occRatio = occupiedFlats / SITE.flats
  const perFlatBase = occupiedFlats ? Math.floor(residents / occupiedFlats) : 0
  const perFlatExtra = occupiedFlats ? residents % occupiedFlats : 0

  // 2. Nizamiye trafiği & egzoz: J = çıkış + giriş, L = J × 38 g/dk, M = L × 60 / 1000
  const queueCars = row.queueCars
  const traffic = trafficLevel(queueCars)
  const trafficHigh = traffic.key === 'red'
  const congestion = Math.round((queueCars / PEAK_QUEUE) * 100)
  const exhaustGPerMin = queueCars * PARAMS.co2GramPerIdleCarMin
  const exhaustKgPerHour = +((exhaustGPerMin * 60) / 1000).toFixed(1)
  const idleFuelL = +(exhaustKgPerHour / 2.31).toFixed(1) // 2,31 kg CO₂ / L benzin
  const queueMeters = Math.round(queueCars * 6.5)
  const waitMinutes = row.waitMinutes

  // 3. Elektrik kaynaklı iç ısı: S = F × 0,075 + F × 0,25 + G × 0,03
  const lightingKw = +(occupiedFlats * PARAMS.lightingKwPerOccupiedFlat).toFixed(1)
  const deviceKw = +(occupiedFlats * PARAMS.deviceKwPerOccupiedFlat + emptyFlats * PARAMS.standbyKwPerEmptyFlat).toFixed(1)
  const applianceHeatKw = occupiedFlats * (PARAMS.lightingKwPerOccupiedFlat + PARAMS.deviceKwPerOccupiedFlat) +
    emptyFlats * PARAMS.standbyKwPerEmptyFlat

  // 4. İnsan vücut ısısı: P = N × 0,100 ; toplam iç kazanç = P + S
  const bodyHeatKwRaw = (residents * PARAMS.wattPerPerson) / 1000
  const bodyHeatKw = +bodyHeatKwRaw.toFixed(1)
  const internalGainKw = +(bodyHeatKwRaw + applianceHeatKw).toFixed(1)

  // 5. Hibrit karar: 18–25°C ve ≤10 rölanti araç → pencere aç; >20 araç → egzoz, pencere kapalı
  const ventRangeOk = tOut >= PARAMS.naturalVentMin && tOut <= PARAMS.naturalVentMax
  const naturalAllowed = ventRangeOk && queueCars <= PARAMS.naturalVentMaxCars
  let siteMode
  if (!isSummer) siteMode = 'heating'
  else if (naturalAllowed && tOut <= PARAMS.freeCoolingMax) siteMode = 'free'
  else if (naturalAllowed) siteMode = 'natural'
  else siteMode = 'ac-eco'

  // 6. Kış ısıtma: O = 13,2 × (21 − T), T_eco = G × 0,22 × 3, U = MAKS(0; O − P − S − T_eco)
  const heatingBaselineRaw = isSummer ? 0 : PARAMS.uaKwPerK * (PARAMS.winterTarget - tOut)
  const ecoSavingRaw = isSummer ? 0 : emptyFlats * PARAMS.uaKwPerKPerFlat * (PARAMS.winterTarget - PARAMS.ecoStandbyWinter)
  const heatingNetRaw = isSummer ? 0 : Math.max(0, heatingBaselineRaw - bodyHeatKwRaw - applianceHeatKw - ecoSavingRaw)
  const heatingBaselineKw = +heatingBaselineRaw.toFixed(1)
  const heatingNetKw = +heatingNetRaw.toFixed(1)
  const ecoSavingKw = +ecoSavingRaw.toFixed(1)
  const heatingSavingKw = +(heatingBaselineRaw - heatingNetRaw).toFixed(1)
  // V = (P + S + T_eco) / O
  const heatingSavingPercent = heatingBaselineRaw ? Math.round(((heatingBaselineRaw - heatingNetRaw) / heatingBaselineRaw) * 100) : 0
  // Q = P / O : yalnızca insan vücut ısısının sağladığı tasarruf
  const humanSavingPercent = heatingBaselineRaw ? +((bodyHeatKwRaw / heatingBaselineRaw) * 100).toFixed(1) : 0
  const gasM3PerHour = +(heatingNetRaw / GAS_KWH_PER_M3).toFixed(1) // W = U / (9,59 × 0,93)
  const humanGasM3PerHour = isSummer ? 0 : +(bodyHeatKwRaw / GAS_KWH_PER_M3).toFixed(2) // R = P / (9,59 × 0,93)

  // 7. Yaz soğutma: Z = T ≤ 24 ise 0, değilse 13,2 × (T − 24) + Q_güneş + P + S
  let acCoolingRaw = 0
  if (isSummer && siteMode === 'ac-eco' && tOut > PARAMS.summerTarget) {
    acCoolingRaw = PARAMS.uaKwPerK * (tOut - PARAMS.summerTarget) + row.solarKw + bodyHeatKwRaw + applianceHeatKw
  }
  const acCoolingKw = +acCoolingRaw.toFixed(1)
  const acElectricKw = +(acCoolingRaw / PARAMS.cop).toFixed(1) // P_klima = Z / 3,2
  const acCapacityPercent = Math.round((acCoolingRaw / AC_CAPACITY_KW) * 100)

  // AA = Z / 3,2 + S
  const electricKw = +(acCoolingRaw / PARAMS.cop + applianceHeatKw).toFixed(1)

  // 8. Daire bazlı durum
  const occupiedIdx = OCCUPANCY_ORDER.slice(0, occupiedFlats)
  const occupiedSet = new Set(occupiedIdx)
  // Fazla sakinler önce kapasitesi yüksek (4 kişilik, D3) dairelere yerleşir
  const extraSet = new Set(
    [...occupiedIdx].sort((a, b) => FLATS[b].capacity - FLATS[a].capacity || a - b).slice(0, perFlatExtra),
  )
  const flats = FLATS.map((f, i) => {
    const occupied = occupiedSet.has(i)
    const occupants = occupied ? perFlatBase + (extraSet.has(i) ? 1 : 0) : 0
    let mode
    if (!occupied) mode = 'standby'
    else if (f.roadSide && trafficHigh) mode = 'recirc'
    else mode = siteMode
    const southBoost = isSummer && f.south ? 0.6 * solar : 0
    let temp
    if (mode === 'standby') temp = isSummer ? Math.min(28, tOut) : PARAMS.ecoStandbyWinter
    else if (mode === 'heating') temp = PARAMS.winterTarget
    else if (mode === 'free') temp = +(tOut + 1.5).toFixed(1)
    else if (mode === 'natural') temp = +(tOut + 1 + southBoost).toFixed(1)
    else temp = isSummer ? Math.min(PARAMS.summerTarget, tOut + 1.5) : PARAMS.winterTarget // ac-eco / recirc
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
    period: row.period,
    season,
    isSummer,
    tOut,
    solar,
    solarKw: row.solarKw,
    occupiedFlats,
    emptyFlats,
    occRatio,
    occupancyPercent: Math.round(occRatio * 100),
    traffic,
    trafficHigh,
    queueCars,
    queueOut: row.queueOut,
    queueIn: row.queueIn,
    congestion,
    exhaustGPerMin,
    exhaustKgPerHour,
    idleFuelL,
    queueMeters,
    waitMinutes,
    lightingKw,
    deviceKw,
    bodyHeatKw,
    applianceHeatKw: +applianceHeatKw.toFixed(1),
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
    humanSavingPercent,
    ecoSavingKw,
    gasM3PerHour,
    humanGasM3PerHour,
    acCoolingKw,
    acElectricKw,
    acCapacityPercent,
    electricKw,
    flats,
    recircFlats,
  }
}

// Excel sayfa 2'deki 24 saatlik profil (grafik için)
export function computeDailyProfile(season) {
  return HOURLY.map((h) => {
    const sim = computeSimulation({
      residents: Math.round(SITE.flats * SITE.personsPerFlat * h.occupancy),
      hour: h.hour,
      season,
    })
    return {
      hour: h.hour,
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
