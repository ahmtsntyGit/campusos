import { motion } from 'motion/react'
import { CircleCheck, CircleX, Moon, Wind } from 'lucide-react'
import { PARAMS } from '../lib/simulation'
import { AnimatedNumber, Reveal } from './ui'

const DECISION = {
  heating: {
    title: 'Pencereleri Kapalı Tutun – Isıtma Aktif',
    detail: 'Dış hava 18°C altında. Dolu dairelerde 21°C, boş dairelerde 18°C Eco-Standby.',
    box: 'bg-orange-500/10 border-orange-500/25 text-orange-800',
  },
  'ac-eco': {
    title: 'Pencereleri Kapat – Klimayı Eko-Modda Çalıştır',
    detail: 'Dış hava konfor aralığının dışında veya egzoz yüksek. Klimalar 24°C Eko-Mod.',
    box: 'bg-blue-500/10 border-blue-500/25 text-blue-800',
  },
  natural: {
    title: 'Doğal Havalandırma – Pencereleri Aç',
    detail: 'Dış hava 18–25°C ve egzoz düşük. Klimalar kapalı, pencereler %30.',
    box: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800',
  },
  free: {
    title: 'Kompresörleri Durdurun – Pencereleri %50 Açın',
    detail: 'Gece dış hava 22°C altında: doğal gece serinletmesi (free-cooling).',
    box: 'bg-teal-500/10 border-teal-500/25 text-teal-800',
  },
}

function Check({ ok, children }) {
  const Icon = ok ? CircleCheck : CircleX
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-apple-subtext">{children}</span>
      <Icon className={`w-4 h-4 shrink-0 ${ok ? 'text-apple-green' : 'text-apple-red'}`} aria-label={ok ? 'Uygun' : 'Uygun değil'} />
    </div>
  )
}

export default function FacadePanel({ sim, onFreeCooling }) {
  const d = DECISION[sim.siteMode]

  return (
    <Reveal delay={0.1} className="lg:col-span-5 apple-card p-5 sm:p-8 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-apple-orange uppercase tracking-wider">
            Makine Müh. • Hibrit Termal Konfor
          </span>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-black/5 whitespace-nowrap shrink-0">60 Split Klima</span>
        </div>
        <h3 className="text-xl font-bold mb-1">Klima vs. Doğal Havalandırma Kararı</h3>
        <p className="text-xs text-apple-subtext mb-4">
          Dış sıcaklık, iç CO₂ ve nizamiye egzozuna göre site genelinde pencere / klima kararı.
        </p>

        <div className="space-y-2 bg-apple-bg p-4 rounded-2xl text-xs mb-4">
          <Check ok={sim.ventRangeOk}>
            Dış sıcaklık {PARAMS.naturalVentMin}–{PARAMS.naturalVentMax}°C aralığında ({sim.tOut.toFixed(1)}°C)
          </Check>
          <Check ok={!sim.trafficHigh}>Nizamiye egzozu düşük ({sim.exhaustGPerMin} g/dk)</Check>
          <Check ok={sim.co2ppm <= 1000}>İç ortam CO₂ ≤ 1000 ppm ({sim.co2ppm} ppm)</Check>
        </div>

        <motion.div
          key={sim.siteMode}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`p-3 rounded-2xl border mb-4 ${d.box}`}
        >
          <div className="text-xs font-bold">{d.title}</div>
          <div className="text-[11px] mt-0.5">{d.detail}</div>
          {sim.recircFlats > 0 && (
            <div className="text-[11px] mt-1.5 font-semibold text-apple-red">
              + A Blok alt kat ({sim.recircFlats} daire): Pencereleri Açmayın – Klima İç Sirkülasyon Modu.
            </div>
          )}
        </motion.div>

        <div className="bg-gradient-to-b from-sky-100/80 to-slate-100 p-4 rounded-3xl border border-black/5 mb-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
            <span>Blok Pencere Açıklığı</span>
            <span className="text-apple-blue font-bold tabular-nums">%{sim.windowPercent}</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {['A', 'B', 'C'].map((b, i) => {
              const open = b === 'A' && sim.recircFlats > 0 ? 0 : sim.windowPercent
              return (
                <div
                  key={b}
                  className="h-20 bg-sky-200/70 rounded-xl border-2 border-white shadow-inner relative overflow-hidden flex items-end justify-center p-1"
                >
                  <motion.div
                    className="w-full h-full bg-white/80 backdrop-blur rounded-lg border border-sky-400/40 flex items-center justify-center"
                    style={{ originY: 1 }}
                    initial={false}
                    animate={{ scaleY: 1 - open / 115 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 16, delay: i * 0.06 }}
                  >
                    <Wind className="w-4 h-4 text-apple-blue" />
                  </motion.div>
                  <span className="absolute top-1.5 left-2 text-[10px] font-bold text-slate-600">{b} Blok</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="space-y-2 bg-apple-bg p-4 rounded-2xl text-xs">
          {sim.isSummer ? (
            <>
              <Line label="Klima Soğutma Yükü">
                <AnimatedNumber value={sim.acCoolingKw} decimals={1} /> kW
              </Line>
              <Line label={`COP (Split/Inverter)`}>{PARAMS.cop.toLocaleString('tr-TR')}</Line>
              <Line label="Kompresör Elektrik Çekişi" strong>
                <AnimatedNumber value={sim.acElectricKw} decimals={1} /> kW
              </Line>
            </>
          ) : (
            <>
              <Line label={`Baz Isıtma İhtiyacı (21°C, ${sim.tOut.toFixed(1)}°C dış)`}>
                {sim.heatingBaselineKw.toFixed(1)} kW
              </Line>
              <Line label={`İnsan Vücut Isısı (N×100 W, %${sim.humanSavingPercent.toLocaleString('tr-TR')})`} green>
                - <AnimatedNumber value={sim.bodyHeatKw} decimals={1} /> kW
              </Line>
              <Line label="Aydınlatma + Cihaz Isısı" green>
                - <AnimatedNumber value={sim.applianceHeatKw} decimals={1} /> kW
              </Line>
              <Line label="Boş Daire Eco-Standby (18°C)" green>
                - <AnimatedNumber value={sim.ecoSavingKw} decimals={1} /> kW
              </Line>
              <Line label="Net Kombi / Kalorifer Yükü" strong>
                <AnimatedNumber value={sim.heatingNetKw} decimals={1} /> kW
              </Line>
            </>
          )}
        </div>
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={onFreeCooling}
        className="mt-5 w-full py-3 rounded-2xl bg-apple-blue text-white text-xs font-semibold hover:bg-blue-600 transition-colors shadow-sm flex items-center justify-center gap-2"
      >
        <Moon className="w-4 h-4" />
        <span>Gece Serinletmeyi Test Et (Senaryo D • Yaz)</span>
      </motion.button>
    </Reveal>
  )
}

function Line({ label, children, green, strong }) {
  return (
    <div className={`flex items-center justify-between gap-3 ${strong ? 'pt-2 border-t border-black/5' : ''}`}>
      <span className={strong ? 'font-semibold' : 'text-apple-subtext'}>{label}:</span>
      <span
        className={`tabular-nums whitespace-nowrap shrink-0 ${strong ? 'text-sm font-extrabold text-apple-orange' : 'font-bold'} ${
          green ? 'text-apple-green' : ''
        }`}
      >
        {children}
      </span>
    </div>
  )
}
