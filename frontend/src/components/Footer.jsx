import { useSettings } from '../lib/SettingsContext'

export default function Footer() {
  const { settings } = useSettings()

  const name       = settings?.full_name    || 'Tanvir'
  const githubUrl  = settings?.github_url   || '#'
  const linkedinUrl= settings?.linkedin_url || '#'
  const twitterUrl = settings?.twitter_url  || '#'

  const socials = [
    { label: 'GitHub',   href: githubUrl },
    { label: 'LinkedIn', href: linkedinUrl },
    { label: 'Twitter',  href: twitterUrl },
  ].filter(s => s.href && s.href !== '#')

  return (
    <footer className="border-t border-white/5 py-10 px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">

        <p className="text-text-secondary/50 text-xs font-mono">
          © {new Date().getFullYear()} {name} — Built with React & Node.js
        </p>

        <div className="flex items-center gap-6">
          {socials.map(s => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
              className="text-xs font-mono text-text-secondary/50 hover:text-text-primary transition-colors duration-300">
              {s.label}
            </a>
          ))}
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-xs font-mono text-text-secondary/50 hover:text-primary transition-colors duration-300">
            ↑ top
          </button>
        </div>
      </div>
    </footer>
  )
}
