import { useEffect } from 'react'
import { motion, useSpring, useTransform } from 'motion/react'

const EASE = [0.16, 1, 0.3, 1]

// Kaydırınca yumuşakça beliren blok
export function Reveal({ children, className = '', delay = 0, as = 'div', ...rest }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

// Değer değiştikçe yaylı (spring) sayaç animasyonu
export function AnimatedNumber({ value, decimals = 0, locale = false }) {
  const spring = useSpring(value, { stiffness: 120, damping: 22, mass: 0.6 })
  const display = useTransform(spring, (v) =>
    locale ? Math.round(v).toLocaleString('tr-TR') : v.toFixed(decimals),
  )
  useEffect(() => {
    spring.set(value)
  }, [spring, value])
  return <motion.span>{display}</motion.span>
}

// Genişliği animasyonlu ilerleme çubuğu
export function ProgressBar({ percent, className }) {
  return (
    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
      <motion.div
        className={`h-full rounded-full ${className}`}
        initial={false}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.6, ease: EASE }}
      />
    </div>
  )
}

export function IconBox({ icon: Icon, className, size = 'w-9 h-9' }) {
  return (
    <div className={`${size} rounded-2xl flex items-center justify-center shrink-0 ${className}`}>
      <Icon className="w-5 h-5" />
    </div>
  )
}

export { EASE }
