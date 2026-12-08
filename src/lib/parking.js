// Akıllı site otoparkı veri modeli
// 60 daire × 1,1 araç ≈ 66 site aracı → 3 blok × 22 peron + 6 EV şarj = 72 peron
const SAMPLE_PLATES = ['06 AB 342', '34 KL 108', '06 RT 991', '35 MN 404', '06 FY 019', '16 TV 772', '06 HS 512', '34 EC 883']

export const ZONES = [
  { key: 'ALL', label: 'Tüm Site (72)' },
  { key: 'A', label: 'A Blok' },
  { key: 'B', label: 'B Blok' },
  { key: 'C', label: 'C Blok' },
  { key: 'EV', label: 'EV Şarj', icon: true },
]

const BLOCK_ZONES = [
  { key: 'A', name: 'A Blok • Açık Otopark', baseDistance: 8 },
  { key: 'B', name: 'B Blok • Kapalı Otopark', baseDistance: 12 },
  { key: 'C', name: 'C Blok • Kapalı Otopark', baseDistance: 15 },
]
const SPOTS_PER_BLOCK = 22

export function createParkingSpots() {
  const spots = []
  BLOCK_ZONES.forEach(({ key, name, baseDistance }) => {
    for (let i = 1; i <= SPOTS_PER_BLOCK; i++) {
      let type = 'Sakin (Kayıtlı Araç)'
      if (i === 1) type = 'Engelli'
      else if (i >= SPOTS_PER_BLOCK - 1) type = 'Misafir'
      spots.push({
        id: `${key}-${String(i).padStart(2, '0')}`,
        zone: key,
        zoneName: name,
        distance: baseDistance + i * 2,
        type,
        status: 'free',
        plate: null,
      })
    }
  })
  for (let i = 1; i <= 6; i++) {
    spots.push({
      id: `EV-0${i}`,
      zone: 'EV',
      zoneName: 'Site EV Şarj İstasyonu',
      distance: 20 + i * 2,
      type: '22kW AC Şarj',
      status: 'free',
      plate: null,
    })
  }
  return spots
}

// Senaryodaki doluluk oranına göre deterministik dağılım
export function syncSpotsWithRatio(spots, fullRatio) {
  const n = SPOTS_PER_BLOCK * BLOCK_ZONES.length
  return spots.map((spot, idx) => {
    if (spot.zone === 'EV') {
      const ev = idx % 2 === 0 && fullRatio > 0.5
      return { ...spot, status: ev ? 'ev' : 'free', plate: ev ? '06 ZERO 01' : null }
    }
    const hash = ((idx * 37) % n) / n
    return hash < fullRatio
      ? { ...spot, status: 'full', plate: SAMPLE_PLATES[idx % SAMPLE_PLATES.length] }
      : { ...spot, status: 'free', plate: null }
  })
}

export function countSpots(spots) {
  const counts = { free: 0, full: 0, ev: 0 }
  spots.forEach((s) => counts[s.status]++)
  return {
    ...counts,
    total: spots.length,
    occupancy: Math.round(((counts.full + counts.ev) / spots.length) * 100),
  }
}

// Blok girişine en yakın boş peron
export function findNearestFree(spots) {
  return spots
    .filter((s) => s.status === 'free')
    .reduce((best, s) => (!best || s.distance < best.distance ? s : best), null)
}
