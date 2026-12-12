// Akıllı site otoparkı veri modeli
// 60 daire × 1,1 araç ≈ 66 site aracı → 3 blok × 22 peron + 6 EV şarj = 72 peron
// Peron durumları: free (boş) • full (dolu) • ev (şarj istasyonunda şarjda) • reserved (daire adına rezerve)
import { FLATS, floorLabel } from './simulation.js'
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

// Senaryodaki doluluk oranına göre deterministik dağılım (rezervasyonlar korunur)
export function syncSpotsWithRatio(spots, fullRatio) {
  const n = SPOTS_PER_BLOCK * BLOCK_ZONES.length
  return spots.map((spot, idx) => {
    if (spot.status === 'reserved') return spot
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

/* ------------------------------------------------------------------ */
/* Dairelerin kayıtlı telefon numaraları (rezervasyon doğrulaması)     */
/* ------------------------------------------------------------------ */
// +90 sonrası 10 hane: 530 0{blok 1-3}0 10{daire 01-20}  →  A-10 = 530 010 1010, C-05 = 530 030 1005
export const PHONE_DIGITS = 10
const BLOCK_DIGIT = { A: 1, B: 2, C: 3 }
export const phoneOfFlat = (flat) => `5300${BLOCK_DIGIT[flat.block]}010${String(flat.no).padStart(2, '0')}`

const FLAT_BY_PHONE = new Map(FLATS.map((f) => [phoneOfFlat(f), f]))
export const FLAT_BY_ID = new Map(FLATS.map((f) => [f.id, f]))
export const findFlatByPhone = (digits) => FLAT_BY_PHONE.get(digits) ?? null

// "5300101010" → "530 010 1010"
export function formatPhone(digits) {
  const d = digits.slice(0, PHONE_DIGITS)
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6)].filter(Boolean).join(' ')
}

export const flatLabel = (flat) => `${flat.block} Blok • Daire ${String(flat.no).padStart(2, '0')} (${floorLabel(flat.floor)})`

export function countSpots(spots) {
  const counts = { free: 0, full: 0, ev: 0, reserved: 0 }
  spots.forEach((s) => counts[s.status]++)
  return {
    ...counts,
    total: spots.length,
    occupancy: Math.round(((counts.full + counts.ev + counts.reserved) / spots.length) * 100),
  }
}

// Blok girişine en yakın boş peron
export function findNearestFree(spots) {
  return spots
    .filter((s) => s.status === 'free')
    .reduce((best, s) => (!best || s.distance < best.distance ? s : best), null)
}
