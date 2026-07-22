import { useEffect, useRef, useState } from 'react'
import { getEducation } from '../lib/api'

export default function Education() {
  const sectionRef = useRef(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getEducation()
      .then(d => setItems(d.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.1 }
    )
    sectionRef.current?.querySelectorAll('.reveal')?.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [items])

  if (!loading && items.length === 0) return null

  return (
    <section id="education" ref={sectionRef} className="py-28 px-6 relative">
      <div className="max-w-4xl mx-auto">

        {/* Section label */}
        <div className="reveal flex items-center gap-4 mb-16">
          <span className="text-primary text-sm font-mono">06.</span>
          <h2 className="text-2xl md:text-3xl font-black text-text-primary">Education</h2>
          <div className="flex-1 h-px bg-white/5 max-w-xs" />
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="flex flex-col sm:flex-row items-start gap-6 p-8 rounded-2xl border border-white/5 bg-white/2">
            <div className="skeleton w-16 h-16 rounded-xl shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="skeleton h-5 w-2/3 rounded" />
              <div className="skeleton h-4 w-1/2 rounded" />
              <div className="skeleton h-4 w-1/3 rounded" />
            </div>
          </div>
        )}

        {/* Education cards */}
        <div className="space-y-6">
          {items.map((item, i) => (
            <div
              key={item.id}
              className="reveal flex flex-col sm:flex-row items-start gap-6 p-8 rounded-2xl border border-white/5 bg-white/2 hover:border-primary/20 hover:bg-white/4 transition-all duration-500"
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              {/* Icon */}
              <div className="inline-flex p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
                </svg>
              </div>

              {/* Content */}
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-text-primary">
                  {item.institution}
                </h3>
                <p className="text-sm text-primary/80 font-mono">
                  {item.degree}
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <span className="text-xs font-mono px-3 py-1 rounded-full border border-white/10 text-text-secondary/60">
                    {item.period}
                  </span>
                  {item.status && (
                    <span className="text-xs font-mono px-3 py-1 rounded-full border border-success/20 bg-success/5 text-success">
                      {item.status}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
