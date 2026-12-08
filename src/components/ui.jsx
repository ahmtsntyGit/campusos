import { useEffect, useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'motion/react'

const EASE = [0.16, 1, 0.3, 1]

// Kaydırınca yumuşakça beliren blok.
// CSS geçişi kullanır: tarayıcı animasyonu kompozitörde yürütür, büyük kartlar
// her karede JS ile yeniden çizilmez (kaydırma takılmasını önler).
export function Reveal({ children, className = '', delay = 0, as = 'div', style, ...rest }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -60px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const Tag = as
  return (
    <Tag
      ref={ref}
      className={`reveal ${shown ? 'reveal-in' : ''} ${className}`}
      style={{ ...style, transitionDelay: delay ? `${delay}s` : undefined }}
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
