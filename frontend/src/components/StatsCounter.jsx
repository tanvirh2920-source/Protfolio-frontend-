import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../lib/SettingsContext'

function useCountUp(target, isVisible, duration = 2000) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!isVisible) { setCount(0); return }

    let start = 0
    const increment = target / (duration / 16)
    let raf

    function step() {
      start += increment
      if (start >= target) {
        setCount(target)
      } else {
        setCount(Math.floor(start))
        raf = requestAnimationFrame(step)
      }
    }

    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [isVisible, target, duration])

  return count
}

function StatCard({ label, target, suffix, isVisible, delay }) {
  const count = useCountUp(target, isVisible)

  return (
    <div
      className="reveal text-center p-6 rounded-2xl border border-white/5 bg-white/2 hover:border-primary/20 hover:bg-white/4 transition-all duration-500"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="text-4xl md:text-5xl font-black text-text-primary mb-2 tabular-nums">
        {count}
        <span className="text-primary">{suffix}</span>
      </div>
      <p className="text-xs font-mono text-text-secondary/60 tracking-widest uppercase">
        {label}
      </p>
    </div>
  )
}

export default function StatsCounter() {
  const sectionRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  const { settings } = useSettings()

  const stats = [
    { label: 'Projects Completed', target: settings?.stat_projects ?? 15, suffix: '+' },
    { label: 'Technologies Used',  target: settings?.stat_technologies ?? 20, suffix: '+' },
    { label: 'GitHub Repos',       target: settings?.stat_repos ?? 30, suffix: '+' },
    { label: 'Cups of Coffee',     target: settings?.stat_coffee ?? 999, suffix: '+' },
  ]

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
        else setIsVisible(false)
      },
      { threshold: 0.3 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.1 }
    )
    sectionRef.current?.querySelectorAll('.reveal')?.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={sectionRef} className="py-16 px-6 relative">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, i) => (
            <StatCard
              key={stat.label}
              {...stat}
              isVisible={isVisible}
              delay={i * 100}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
