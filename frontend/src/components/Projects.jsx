import { useState, useEffect, useRef } from 'react'
import { getProjects } from '../lib/api'

function useReveal(ref, deps = []) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible')
      }),
      { threshold: 0.08 }
    )
    const els = ref.current?.querySelectorAll('.reveal')
    els?.forEach(el => observer.observe(el))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)
  const sectionRef = useRef(null)
  useReveal(sectionRef, [loading])

  useEffect(() => {
    getProjects()
      .then(d => setProjects(d.data || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section id="projects" ref={sectionRef} className="py-28 px-6 relative">
      <div className="max-w-6xl mx-auto">

        {/* Section label */}
        <div className="reveal flex items-center gap-4 mb-16">
          <span className="text-primary text-sm font-mono">07.</span>
          <h2 className="text-2xl md:text-3xl font-black text-text-primary">Featured Projects</h2>
          <div className="flex-1 h-px bg-white/5 max-w-xs" />
        </div>

        {/* Loading */}
        {loading && (
          <div className="space-y-6">
            {[1,2,3].map(i => (
              <div key={i} className="flex gap-6 p-6 border border-white/5 rounded-2xl">
                <div className="skeleton w-16 h-16 rounded-xl shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="skeleton h-5 w-1/3 rounded" />
                  <div className="skeleton h-3 w-full rounded" />
                  <div className="skeleton h-3 w-2/3 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="reveal text-center py-16">
            <p className="text-text-secondary mb-4">{error}</p>
            <button onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-full border border-primary text-primary text-sm hover:bg-primary hover:text-white transition-all duration-300">
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && projects.length === 0 && (
          <p className="reveal text-center text-text-secondary py-16">No projects yet.</p>
        )}

        {/* Project list — tamalsen.dev style: numbered rows */}
        {!loading && !error && projects.length > 0 && (
          <div className="space-y-0">
            {projects.map((project, i) => (
              <div key={project.id}
                className="reveal group border-t border-white/5 last:border-b py-8 flex flex-col md:flex-row md:items-start gap-6 hover:bg-white/2 transition-colors duration-300 -mx-4 px-4 rounded-xl"
                style={{ transitionDelay: `${i * 60}ms` }}>

                {/* Number */}
                <span className="text-xs font-mono text-primary/50 mt-1 shrink-0 w-8">
                  {String(i + 1).padStart(2, '0')}
                </span>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start gap-3 mb-3">
                    <h3 className="text-lg font-bold text-text-primary group-hover:text-primary transition-colors duration-300">
                      {project.title}
                    </h3>
                    {project.featured && (
                      <span className="px-2 py-0.5 text-xs font-mono text-primary border border-primary/30 rounded-full">
                        featured
                      </span>
                    )}
                  </div>
                  <p className="text-text-secondary/80 text-sm leading-relaxed mb-4 max-w-2xl">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(project.tech_stack || []).map(tech => (
                      <span key={tech} className="text-xs font-mono text-text-secondary/60">{tech}</span>
                    )).reduce((acc, el, idx) => idx === 0 ? [el] : [...acc, <span key={`sep-${idx}`} className="text-white/10">·</span>, el], [])}
                  </div>
                </div>

                {/* Links */}
                <div className="flex items-center gap-3 shrink-0">
                  {project.github_link && (
                    <a href={project.github_link} target="_blank" rel="noopener noreferrer"
                      className="p-2 text-text-secondary/50 hover:text-text-primary transition-colors" aria-label="GitHub">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                      </svg>
                    </a>
                  )}
                  {project.demo_link && (
                    <a href={project.demo_link} target="_blank" rel="noopener noreferrer"
                      className="p-2 text-text-secondary/50 hover:text-text-primary transition-colors" aria-label="Live demo">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
