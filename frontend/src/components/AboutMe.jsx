import { useEffect, useRef } from 'react'
import { useSettings } from '../lib/SettingsContext'

export default function AboutMe() {
  const sectionRef = useRef(null)
  const { settings } = useSettings()

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.1 }
    )
    sectionRef.current?.querySelectorAll('.reveal')?.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [settings])

  const name     = settings?.full_name || 'Tanvir Hasan'
  const title    = settings?.title     || 'Full-Stack Dev'
  const location = settings?.location  || 'Dhaka, Bangladesh'
  const aboutText = settings?.about_text || `Hi! I'm ${name}, a passionate Full-Stack Web Developer based in ${location}. I love turning complex problems into simple, elegant, and intuitive digital solutions.

My journey in web development started with curiosity about how things work on the internet, and it quickly turned into a deep passion for building performant, user-friendly applications. I enjoy working across the entire stack — from crafting pixel-perfect UIs to designing robust backend architectures.

When I'm not coding, you'll find me exploring new technologies, contributing to open-source projects, or learning something new to stay ahead in this ever-evolving field.`

  // Split about text into paragraphs
  const paragraphs = aboutText.split('\n').filter(p => p.trim())

  return (
    <section id="about" ref={sectionRef} className="py-28 px-6 relative">
      <div className="max-w-6xl mx-auto">

        {/* Section label */}
        <div className="reveal flex items-center gap-4 mb-16">
          <span className="text-primary text-sm font-mono">02.</span>
          <h2 className="text-2xl md:text-3xl font-black text-text-primary">About Me</h2>
          <div className="flex-1 h-px bg-white/5 max-w-xs" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">

          {/* Left — text (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            {paragraphs.map((para, i) => (
              <p
                key={i}
                className="reveal text-text-secondary leading-relaxed text-base lg:text-lg"
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                {para}
              </p>
            ))}

            {/* Quick facts */}
            <div className="reveal grid grid-cols-2 gap-4 pt-4" style={{ transitionDelay: `${paragraphs.length * 80}ms` }}>
              {[
                { label: 'Name', value: name },
                { label: 'Location', value: location },
                { label: 'Focus', value: title },
                { label: 'Availability', value: 'Open to Work' },
              ].map(fact => (
                <div key={fact.label}>
                  <span className="text-xs font-mono text-primary/70 tracking-widest uppercase">{fact.label}</span>
                  <p className="text-text-primary text-sm mt-1">{fact.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — decorative code card (2 cols) */}
          <div className="lg:col-span-2 flex items-start justify-center">
            <div className="reveal relative w-full max-w-xs" style={{ transitionDelay: '200ms' }}>
              {/* Decorative border offset */}
              <div className="absolute -inset-3 rounded-2xl border border-primary/20 -z-10 translate-x-3 translate-y-3" />
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-dark-card p-8 space-y-6">
                {/* Code-style intro */}
                <div className="font-mono text-sm space-y-2">
                  <p className="text-text-secondary/60">
                    <span className="text-primary/80">const</span>{' '}
                    <span className="text-accent">developer</span>{' '}
                    <span className="text-text-secondary/40">=</span>{' '}
                    <span className="text-text-secondary/60">{'{'}</span>
                  </p>
                  <p className="pl-4 text-text-secondary/80">
                    <span className="text-admin-accent">name</span>:{' '}
                    <span className="text-success">&apos;{name}&apos;</span>,
                  </p>
                  <p className="pl-4 text-text-secondary/80">
                    <span className="text-admin-accent">role</span>:{' '}
                    <span className="text-success">&apos;{title}&apos;</span>,
                  </p>
                  <p className="pl-4 text-text-secondary/80">
                    <span className="text-admin-accent">passion</span>:{' '}
                    <span className="text-success">&apos;Building things&apos;</span>,
                  </p>
                  <p className="pl-4 text-text-secondary/80">
                    <span className="text-admin-accent">coffee</span>:{' '}
                    <span className="text-primary">true</span>,
                  </p>
                  <p className="text-text-secondary/60">{'};'}</p>
                </div>

                {/* Blinking cursor */}
                <div className="flex items-center gap-2">
                  <span className="text-primary font-mono text-sm">❯</span>
                  <span className="w-2 h-5 bg-primary/70 animate-pulse rounded-sm" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
