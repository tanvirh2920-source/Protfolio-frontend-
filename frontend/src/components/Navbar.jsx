import { useState, useEffect } from 'react'
import { useSettings } from '../lib/SettingsContext'

const NAV = [
  { num: '01', label: 'Home',       href: '#home'       },
  { num: '02', label: 'About',      href: '#about'      },
  { num: '03', label: 'Services',   href: '#services'   },
  { num: '04', label: 'Skills',     href: '#skills'     },
  { num: '05', label: 'Experience', href: '#experience' },
  { num: '06', label: 'Education',  href: '#education'  },
  { num: '07', label: 'Projects',   href: '#projects'   },
  { num: '08', label: 'Contact',    href: '#contact'    },
]

export default function Navbar() {
  const [scrolled,   setScrolled]   = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { settings } = useSettings()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const name      = settings?.full_name  || 'Tanvir'
  const resumeUrl = settings?.resume_url || 'Tanvir Hasan CV.pdf'

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled ? 'bg-dark/90 backdrop-blur-xl border-b border-white/5' : 'bg-transparent'
    }`}>
      <div className="max-w-6xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* Logo */}
        <a href="#home" className="font-black text-lg tracking-tight text-text-primary hover:text-primary transition-colors duration-300">
          {name}<span className="text-primary">.</span>
        </a>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {NAV.map(link => (
            <a key={link.href} href={link.href}
              className="group flex items-baseline gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors duration-300">
              <span className="text-primary text-xs font-mono">{link.num}</span>
              <span className="group-hover:text-text-primary">{link.label}</span>
            </a>
          ))}
          <a href={resumeUrl} download
            className="ml-4 px-5 py-2 rounded-full text-sm font-semibold border border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300">
            Resume
          </a>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2 text-text-secondary hover:text-text-primary"
          onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d={mobileOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      <div className={`md:hidden fixed inset-0 top-16 z-40 transition-all duration-300 ${mobileOpen ? 'visible' : 'invisible'}`}>
        <div className={`absolute inset-0 bg-dark/95 backdrop-blur-xl transition-opacity duration-300 ${mobileOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setMobileOpen(false)} />
        <div className={`absolute inset-x-0 top-0 p-8 flex flex-col gap-1 transition-transform duration-300 ${mobileOpen ? 'translate-y-0' : '-translate-y-4'}`}>
          {NAV.map(link => (
            <a key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
              className="flex items-baseline gap-3 py-4 border-b border-white/5 text-text-secondary hover:text-text-primary transition-colors">
              <span className="text-primary text-xs font-mono">{link.num}</span>
              <span className="text-xl font-semibold">{link.label}</span>
            </a>
          ))}
          <a href={resumeUrl} download onClick={() => setMobileOpen(false)}
            className="mt-6 text-center py-3 rounded-full border border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-all duration-300">
            Download Resume
          </a>
        </div>
      </div>
    </nav>
  )
}
