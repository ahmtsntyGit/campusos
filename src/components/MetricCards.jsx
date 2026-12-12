import { motion } from 'motion/react'
import { Car, Flame, Snowflake, Zap } from 'lucide-react'
import { AC_CAPACITY_KW, PARAMS } from '../lib/simulation'
import { AnimatedNumber, IconBox, ProgressBar } from './ui'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
}

function Card({ children, className = '' }) {
  return (
    <motion.div
      variants={item}
      whileHover={{ y: -3 }}
      className={`apple-card p-6 flex flex-col justify-between relative overflow-hidden ${className}`}
    >
      {children}
    </motion.div>
  )
}

function CardHeader({ title, icon, iconClass }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <span className="text-xs font-semibold text-apple-subtext uppercase tracking-wider">{title}</span>
      <IconBox icon={icon} className={iconClass} />
    </div>
  )
}

const Pill = ({ className, children }) => (
  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${className}`}>{children}</span>
)

const TRAFFIC_PILL = {
  red: 'text-apple-red bg-red-500/10',
  yellow: 'text-amber-700 bg-amber-400/20',
  green: 'text-emerald-700 bg-emerald-500/10',
}
const TRAFFIC_BAR = { red: 'bg-apple-red', yellow: 'bg-amber-400', green: 'bg-apple-green' }

export default function MetricCards({ sim }) {
  const acNote = !sim.isSummer
    ? 'Kış: soğutma pasif, klimalar ara mevsim ısıtma desteğinde beklemede.'
    : sim.siteMode === 'free'
      ? 'Gece serinletme: kompresörler durduruldu, klima elektriği 0 kW.'
      : sim.siteMode === 'natural'
        ? 'Dış hava 18–25°C ve egzoz düşük: doğal havalandırma yeterli.'
        : `Pencereler kapalı, klimalar 24°C Eko-Mod. Kapasite: ${AC_CAPACITY_KW} kW (60 split).`

  return (
    <motion.div
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8"
    >
      {/* 1. Klima soğutma yükü */}
      <Card className={sim.isSummer && sim.acCapacityPercent >= 75 ? 'ring-2 ring-apple-orange' : ''}>
        <div>
          <CardHeader title="Klima Soğutma Yükü" icon={Snowflake} iconClass="bg-blue-500/10 text-apple-blue" />
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="text-3xl font-bold tracking-tight tabular-nums">
              <AnimatedNumber value={sim.acCoolingKw} decimals={1} /> kW
            </h3>
            <Pill className="text-apple-blue bg-blue-500/10">
              <AnimatedNumber value={sim.acElectricKw} decimals={1} /> kW elektrik
            </Pill>
          </div>
          <p className="text-xs text-apple-subtext mt-1">Kompresör çekişi = Soğutma / COP ({PARAMS.cop.toLocaleString('tr-TR')})</p>
        </div>
        <div className="mt-6 pt-4 border-t border-black/5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-apple-subtext">Klima Kapasite Kullanımı</span>
            <span className="font-bold tabular-nums">%{sim.acCapacityPercent}</span>
          </div>
          <ProgressBar percent={sim.acCapacityPercent} className="bg-gradient-to-r from-apple-blue to-sky-400" />
          <p className="text-[11px] text-apple-subtext mt-2">{acNote}</p>
        </div>
      </Card>

      {/* 2. Kış ısıtma ihtiyacı / tasarrufu */}
      <Card>
        <div>
          <CardHeader title="Kış Isıtma İhtiyacı" icon={Flame} iconClass="bg-orange-500/10 text-apple-orange" />
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="text-3xl font-bold tracking-tight tabular-nums">
              <AnimatedNumber value={sim.heatingNetKw} decimals={1} /> kW
            </h3>
            {!sim.isSummer && (
              <Pill className="text-apple-green bg-green-500/10">%{sim.heatingSavingPercent} Tasarruf</Pill>
            )}
          </div>
          <p className="text-xs text-apple-subtext mt-1">
            {sim.isSummer
              ? 'Yaz: kombi / kalorifer ısıtması devre dışı.'
              : `Kombi doğalgazı ≈ ${sim.gasM3PerHour.toLocaleString('tr-TR')} m³/saat • İnsan ısısı ${sim.humanGasM3PerHour.toLocaleString('tr-TR')} m³/sa tasarruf`}
          </p>
        </div>
        <div className="mt-6 pt-4 border-t border-black/5 grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-50 p-2 rounded-xl">
            <span className="text-[10px] text-apple-subtext block">İnsan + Cihaz Isısı</span>
            <span className="font-bold tabular-nums text-apple-green">
              -<AnimatedNumber value={sim.isSummer ? 0 : sim.internalGainKw} decimals={1} /> kW
            </span>
          </div>
          <div className="bg-slate-50 p-2 rounded-xl">
            <span className="text-[10px] text-apple-subtext block">Eco-Standby (18°C)</span>
            <span className="font-bold tabular-nums text-apple-green">
              -<AnimatedNumber value={sim.ecoSavingKw} decimals={1} /> kW
            </span>
          </div>
        </div>
      </Card>

      {/* 3. Toplam elektrik */}
      <Card>
        <div>
          <CardHeader title="Toplam Elektrik" icon={Zap} iconClass="bg-purple-500/10 text-apple-purple" />
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold tracking-tight tabular-nums">
              <AnimatedNumber value={sim.electricKw} decimals={1} /> kW
            </h3>
          </div>
          <p className="text-xs text-apple-subtext mt-1">Klima + Aydınlatma + Ev Cihazları (60 daire)</p>
        </div>
        <div className="mt-6 pt-4 border-t border-black/5 grid grid-cols-3 gap-2 text-xs">
          {[
            ['Klima', sim.acElectricKw],
            ['Aydınlatma', sim.lightingKw],
            ['Cihaz', sim.deviceKw],
          ].map(([label, v]) => (
            <div key={label} className="bg-slate-50 p-2 rounded-xl">
              <span className="text-[10px] text-apple-subtext block">{label}</span>
              <span className="font-bold tabular-nums">
                <AnimatedNumber value={v} decimals={1} />
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* 4. Anlık egzoz CO₂ */}
      <Card>
        <div>
          <CardHeader title="Anlık Egzoz CO₂" icon={Car} iconClass="bg-red-500/10 text-apple-red" />
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="text-3xl font-bold tracking-tight tabular-nums">
              <AnimatedNumber value={sim.exhaustGPerMin} /> g/dk
            </h3>
            <Pill className={TRAFFIC_PILL[sim.traffic.key]}>{sim.traffic.label}</Pill>
          </div>
          <p className="text-xs text-apple-subtext mt-1">
            Nizamiyede rölantide: {sim.queueCars} araç × {PARAMS.co2GramPerIdleCarMin} g/dk ={' '}
            {sim.exhaustKgPerHour.toLocaleString('tr-TR')} kg/saat
          </p>
        </div>
        <div className="mt-6 pt-4 border-t border-black/5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-apple-subtext">Nizamiye Darboğaz İndeksi</span>
            <span className="font-bold tabular-nums">%{sim.congestion}</span>
          </div>
          <ProgressBar percent={sim.congestion} className={TRAFFIC_BAR[sim.traffic.key]} />
        </div>
      </Card>
    </motion.div>
  )
}
