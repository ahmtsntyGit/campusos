import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SCENARIOS } from './data/scenarios'
import { computeDailyProfile, computeSimulation } from './lib/simulation'
import { countSpots, createParkingSpots, findNearestFree, syncSpotsWithRatio } from './lib/parking'
import Navbar from './components/Navbar'
import ScenarioPanel from './components/ScenarioPanel'
import LandingHero from './components/LandingHero'
import MetricCards from './components/MetricCards'
import BlockView from './components/BlockView'
import DailyChart from './components/DailyChart'
import ParkingSection from './components/ParkingSection'
import TwinMap from './components/TwinMap'
import FacadePanel from './components/FacadePanel'
import Toast from './components/Toast'

function useToast() {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const show = useCallback((title, msg) => {
    clearTimeout(timer.current)
    setToast({ id: Date.now(), title, msg })
    timer.current = setTimeout(() => setToast(null), 3400)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  return [toast, show]
}

const SEASON_LABEL = { winter: 'Kış', summer: 'Yaz' }

// Kaydırma sürerken <html>'e is-scrolling sınıfı ekler (CSS hover efektlerini kapatır)
function useScrollingClass() {
  useEffect(() => {
    const root = document.documentElement
    let timer
    const onScroll = () => {
      if (!timer) root.classList.add('is-scrolling')
      clearTimeout(timer)
      timer = setTimeout(() => {
        root.classList.remove('is-scrolling')
        timer = null
      }, 150)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimeout(timer)
      root.classList.remove('is-scrolling')
    }
  }, [])
}

export default function App() {
  const [scenarioKey, setScenarioKey] = useState('A')
  const [season, setSeason] = useState(SCENARIOS.A.defaultSeason)
  const [residents, setResidents] = useState(SCENARIOS.A.residents)
  const [customMode, setCustomMode] = useState(false)

  const [spots, setSpots] = useState(() =>
    syncSpotsWithRatio(createParkingSpots(), SCENARIOS.A.parkingTargetFullRatio),
  )
  const [selectedId, setSelectedId] = useState('A-04')
  // Telefonda 72 peronun tamamı yerine tek blok gösterilir (seçili peron paneli listenin hemen altında kalır)
  const [zone, setZone] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches ? 'A' : 'ALL',
  )
  const [onlyFree, setOnlyFree] = useState(false)
  const [toast, showToast] = useToast()
  useScrollingClass()

  const scenario = SCENARIOS[scenarioKey]
  const sim = useMemo(
    () =>
      computeSimulation({
        residents,
        hour: scenario.hour,
        season,
      }),
    [residents, scenario, season],
  )
  const profile = useMemo(() => computeDailyProfile(season), [season])
  const counts = useMemo(() => countSpots(spots), [spots])

  const applyScenario = (key, nextSeason, toastTitle, toastMsg) => {
    const sc = SCENARIOS[key]
    const s = nextSeason ?? sc.defaultSeason
    setScenarioKey(key)
    setSeason(s)
    setResidents(sc.residents)
    setCustomMode(false)
    setSpots((prev) => syncSpotsWithRatio(prev, sc.parkingTargetFullRatio))
    showToast(
      toastTitle ?? `Senaryo ${key} Yüklendi (${sc.clock} • ${SEASON_LABEL[s]})`,
      toastMsg ?? 'Isıtma, klima, hibrit havalandırma ve nizamiye trafiği senkronize edildi.',
    )
  }

  const handleSeason = (s) => {
    setSeason(s)
    showToast(`${SEASON_LABEL[s]} Senaryosu`, s === 'summer' ? 'Klima soğutma yükü hesaplanıyor (COP 3,2).' : 'Kış ısıtma ihtiyacı ve tasarrufu hesaplanıyor.')
  }

  const handleResidents = (n) => {
    setResidents(n)
    setCustomMode(true)
  }

  const updateSpot = (id, patch) =>
    setSpots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  const selected = spots.find((s) => s.id === selectedId)

  const toggleSpot = () => {
    if (!selected) return
    if (selected.status === 'reserved') {
      updateSpot(selected.id, { status: 'free', plate: null, reservedBy: null })
      showToast(`${selected.id} Rezervasyonu İptal Edildi`, `${selected.reservedBy} dairesinin rezervasyonu kaldırıldı, peron yeniden müsait.`)
    } else if (selected.status === 'free') {
      const ev = selected.zone === 'EV'
      updateSpot(selected.id, { status: ev ? 'ev' : 'full', plate: '06 YENİ 2026' })
      showToast(
        ev ? `${selected.id} Şarj Başladı` : `${selected.id} Peronu Dolu`,
        ev ? 'Araç şarj istasyonuna bağlandı.' : 'Sensör araç girişini algıladı, harita güncellendi.',
      )
    } else {
      updateSpot(selected.id, { status: 'free', plate: null })
      showToast(`${selected.id} Peronu Boşaldı`, 'Peron diğer sürücüler için yeşil (müsait) olarak işaretlendi.')
    }
  }

  // Daire numarası + kayıtlı telefon ile doğrulanmış rezervasyon
  const reserveSpot = (flatId) => {
    if (!selected || selected.status !== 'free' || selected.zone === 'EV') return
    // Her dairenin tek rezervasyon hakkı vardır
    const existing = spots.find((s) => s.status === 'reserved' && s.reservedBy === flatId)
    if (existing) {
      showToast('Rezervasyon Hakkı Dolu', `${flatId} dairesi zaten ${existing.id} peronunu rezerve etti.`)
      return
    }
    updateSpot(selected.id, { status: 'reserved', plate: null, reservedBy: flatId })
    showToast(`${selected.id} Rezerve Edildi`, `${flatId} dairesi adına 15 dakika tutuluyor; sürücü otoparka yönlendirildi.`)
  }

  const findNearest = () => {
    const spot = findNearestFree(spots)
    if (!spot) {
      showToast('Tüm Peronlar Dolu', 'Lütfen bir peronu boşaltarak simülasyonu test edin.')
      return
    }
    setZone((z) => (z === 'ALL' ? 'ALL' : spot.zone))
    setSelectedId(spot.id)
    showToast(`En Yakın Boş Peron: ${spot.id}`, `Blok girişine sadece ${spot.distance} metre uzaklıkta.`)
  }

  const scrollToParking = () => document.getElementById('otopark')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className="min-h-screen pb-20 selection:bg-apple-blue selection:text-white">
      <Navbar clock={scenario.clock} />

      <LandingHero
        sim={sim}
        scenarioKey={scenarioKey}
        customMode={customMode}
        counts={counts}
        onScenario={(k) => applyScenario(k)}
      />

      <section id="dashboard" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-6 scroll-mt-20">
        <ScenarioPanel
          scenarioKey={scenarioKey}
          season={season}
          sim={sim}
          residents={residents}
          customMode={customMode}
          onScenario={(k) => applyScenario(k)}
          onSeason={handleSeason}
          onResidents={handleResidents}
        />
        <MetricCards sim={sim} />
      </section>

      <BlockView sim={sim} />

      <DailyChart profile={profile} season={season} currentHour={scenario.hour} />

      <section id="harita" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 scroll-mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <TwinMap sim={sim} counts={counts} onParkingClick={scrollToParking} />
          <FacadePanel
            sim={sim}
            onFreeCooling={() =>
              applyScenario(
                'D',
                'summer',
                'Gece Serinletme Aktif (Free-Cooling)',
                'Klima kompresörleri durduruldu, pencereler %50 açıldı.',
              )
            }
          />
        </div>
      </section>

      <ParkingSection
        spots={spots}
        counts={counts}
        selectedId={selectedId}
        onSelect={setSelectedId}
        zone={zone}
        onZone={setZone}
        onlyFree={onlyFree}
        onOnlyFree={setOnlyFree}
        onToggle={toggleSpot}
        onReserve={reserveSpot}
        onFindNearest={findNearest}
      />

      <Toast toast={toast} />
    </div>
  )
}
