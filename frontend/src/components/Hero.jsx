import { useState, useEffect, useRef } from 'react'
import { useSettings } from '../lib/SettingsContext'


export default function Hero() {
  const { settings } = useSettings()
  const [visible,  setVisible]  = useState(false)
  const sectionRef = useRef(null)

  useEffect(() => {
    setVisible(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
  }, [settings])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(false)
          requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
        } else {
          setVisible(false)
        }
      },
      { threshold: 0.1 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  const name        = settings?.full_name    || 'Tanvir Hasan'
  const title       = settings?.title        || 'Full-Stack Web Developer'
  const bio         = settings?.bio          || 'I build modern, performant web applications with clean code and thoughtful design.'
  const resumeUrl   = settings?.resume_url   || 'Tanvir Hasan CV.pdf'
  const githubUrl   = settings?.github_url   || '#'
  const linkedinUrl = settings?.linkedin_url || '#'

  const v = visible ? 'hero-run' : ''

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >

      {/* ── Content — centered ───────────────────────────── */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center py-32">

        {/* Eyebrow */}
        <p className={`text-primary text-xs font-mono tracking-[0.4em] uppercase mb-6 hero-animate hero-d1 ${v}`}>
          Hello I'm
        </p>

        {/* Name */}
        <h1
          className={`font-black leading-none mb-6 text-text-primary hero-animate hero-d2 ${v}`}
          style={{ fontSize: 'clamp(3.5rem, 9vw, 8rem)' }}
        >
          {name}
        </h1>

        {/* Divider */}
        <div className={`flex items-center justify-center gap-4 mb-6 hero-animate hero-d3 ${v}`}>
          <div className="h-px w-16 bg-white/10" />
          <span className="text-text-secondary text-base md:text-lg font-medium">{title}</span>
          <div className="h-px w-16 bg-white/10" />
        </div>

        {/* Bio */}
        <p className={`text-text-secondary/70 text-sm md:text-base leading-relaxed max-w-xl mx-auto mb-10 hero-animate hero-d4 ${v}`}>
          {bio}
        </p>

        {/* CTAs */}
        <div className={`flex flex-wrap items-center justify-center gap-4 mb-10 hero-animate hero-d5 ${v}`}>
          <a href="#contact"
            className="px-8 py-3.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/30">
            Get in touch
          </a>
          <a href={resumeUrl} download
            className="px-8 py-3.5 rounded-full border border-white/15 text-text-secondary text-sm font-semibold hover:border-primary hover:text-primary transition-all duration-300 hover:-translate-y-1">
            Download CV
          </a>
        </div>

        {/* Social links */}
        <div className={`flex items-center justify-center gap-6 hero-animate hero-d6 ${v}`}>
          {[
            {
              label: 'GitHub', href: githubUrl,
              path: 'M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z',
            },
            {
              label: 'LinkedIn', href: linkedinUrl,
              path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
            },
          ].filter(s => s.href && s.href !== '#').map(s => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-text-secondary/50 hover:text-text-primary transition-colors duration-300 group">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d={s.path} />
              </svg>
              <span className="group-hover:text-text-primary">{s.label}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <span className="text-white/20 text-xs tracking-widest uppercase font-mono">scroll</span>
        <div className="w-px h-10 bg-linear-to-b from-white/20 to-transparent" />
      </div>
    </section>
  )
}
