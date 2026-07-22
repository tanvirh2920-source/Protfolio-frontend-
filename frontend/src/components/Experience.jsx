import { useEffect, useRef, useState } from 'react'
import { getExperience } from '../lib/api'

export default function Experience() {
  const sectionRef = useRef(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getExperience()
      .then(d => setItems(d.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.05 }
    )
    sectionRef.current?.querySelectorAll('.reveal')?.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [items])

  if (!loading && items.length === 0) return null

  return (
    <section id="experience" ref={sectionRef} className="py-28 px-6 relative">
      <div className="max-w-4xl mx-auto">

        {/* Section label */}
        <div className="reveal flex items-center gap-4 mb-16">
          <span className="text-primary text-sm font-mono">05.</span>
          <h2 className="text-2xl md:text-3xl font-black text-text-primary">Experience</h2>
          <div className="flex-1 h-px bg-white/5 max-w-xs" />
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-12">
            {[1, 2, 3].map(i => (
              <div key={i} className="pl-10 relative">
                <div className="skeleton w-5.75 h-5.75 rounded-full absolute left-0 top-1.5" />
                <div className="p-6 rounded-2xl border border-white/5 bg-white/2 space-y-3">
                  <div className="skeleton h-5 w-1/3 rounded" />
                  <div className="skeleton h-4 w-1/4 rounded" />
                  <div className="skeleton h-3 w-3/4 rounded" />
                  <div className="skeleton h-3 w-2/3 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Timeline */}
        {!loading && items.length > 0 && (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-2.75 top-2 bottom-2 w-px bg-linear-to-b from-primary/50 via-primary/20 to-transparent" />

            <div className="space-y-12">
              {items.map((item, i) => (
                <div
                  key={item.id}
                  className="reveal relative pl-10"
                  style={{ transitionDelay: `${i * 120}ms` }}
                >
                  {/* Dot on the line */}
                  <div className={`absolute left-0 top-1.5 w-5.75 h-5.75 rounded-full border-2 ${
                    item.current
                      ? 'border-primary bg-primary/20 shadow-lg shadow-primary/30'
                      : 'border-white/20 bg-dark'
                  } transition-all duration-300 z-10`}>
                    {item.current && (
                      <span className="absolute inset-1 rounded-full bg-primary animate-pulse" />
                    )}
                  </div>

                  {/* Content card */}
                  <div className="p-6 rounded-2xl border border-white/5 bg-white/2 hover:border-primary/20 hover:bg-white/4 transition-all duration-500">
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-text-primary">{item.role}</h3>
                        <p className="text-sm text-primary/80 font-mono">{item.company}</p>
                      </div>
                      <span className={`text-xs font-mono px-3 py-1 rounded-full border ${
                        item.current
                          ? 'border-primary/30 bg-primary/10 text-primary'
                          : 'border-white/10 text-text-secondary/60'
                      }`}>
                        {item.period}
                      </span>
                    </div>

                    {/* Description bullets */}
                    {Array.isArray(item.description) && item.description.length > 0 && (
                      <ul className="space-y-2">
                        {item.description.map((point, j) => (
                          <li key={j} className="flex items-start gap-3 text-sm text-text-secondary/70 leading-relaxed">
                            <span className="text-primary/50 mt-1.5 shrink-0">▹</span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
