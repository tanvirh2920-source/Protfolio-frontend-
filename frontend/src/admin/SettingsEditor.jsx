import { useState, useEffect } from 'react'
import { getSettings, adminUpdateSettings, adminUpdateAccount } from '../lib/api'

function Field({ label, name, type = 'text', value, onChange, placeholder, hint }) {
  return (
    <div>
      <label className="block text-sm font-medium text-text-secondary mb-1.5">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200"
      />
      {hint && <p className="mt-1 text-xs text-text-secondary/60">{hint}</p>}
    </div>
  )
}

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  )
}

const EMPTY = {
  full_name: '', title: '', bio: '', email: '',
  location: '', github_url: '', linkedin_url: '', twitter_url: '', resume_url: '',
  stat_projects: 15, stat_technologies: 20, stat_repos: 30, stat_coffee: 999,
  about_text: '',
}

export default function SettingsEditor() {
  const [form,    setForm]    = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [success, setSuccess] = useState(false)
  const [error,   setError]   = useState(null)

  // Account change state
  const [account,      setAccount]      = useState({ current_password: '', new_email: '', new_password: '', confirm_password: '' })
  const [accountSaving, setAccountSaving] = useState(false)
  const [accountSuccess, setAccountSuccess] = useState(false)
  const [accountError,  setAccountError]  = useState(null)

  useEffect(() => {
    getSettings()
      .then(({ data }) => {
        // Ensure no null values replace empty strings in the form
        const safe = Object.fromEntries(
          Object.entries({ ...EMPTY, ...data }).map(([k, v]) => [k, v ?? ''])
        )
        setForm(safe)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    // Client-side validation
    if (!form.full_name?.trim()) return setError('Full name is required.')
    if (!form.title?.trim())     return setError('Job title is required.')
    if (!form.bio?.trim())       return setError('Bio is required.')
    if (!form.email?.trim())     return setError('Email is required.')
    if (!form.location?.trim())  return setError('Location is required.')

    setSaving(true)
    setError(null)
    setSuccess(false)
    try {
      await adminUpdateSettings(form)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="skeleton h-3 w-24 rounded" />
            <div className="skeleton h-11 w-full rounded-xl" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary">Portfolio Settings</h1>
        <p className="text-sm text-text-secondary mt-1">Changes update your live portfolio immediately.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-error/10 border border-error/20 mb-6 animate-fade-in">
          <svg className="w-4 h-4 text-error shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm text-error">{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-success/10 border border-success/20 mb-6 animate-fade-in">
          <svg className="w-4 h-4 text-success shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm text-success">Settings saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Info */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-admin-accent uppercase tracking-wider">Personal Info</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Full Name" name="full_name" value={form.full_name} onChange={handleChange} placeholder="Tanvir" />
            <Field label="Job Title" name="title" value={form.title} onChange={handleChange} placeholder="Full-Stack Web Developer" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Bio</label>
            <textarea
              name="bio"
              rows={3}
              value={form.bio}
              onChange={handleChange}
              placeholder="Write a short bio about yourself..."
              className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200 resize-none"
            />
          </div>
        </div>

        {/* Contact Info */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-admin-accent uppercase tracking-wider">Contact Info</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@email.com" />
            <Field label="Location" name="location" value={form.location} onChange={handleChange} placeholder="Dhaka, Bangladesh" />
          </div>
        </div>

        {/* Social Links */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-admin-accent uppercase tracking-wider">Social Links</h2>
          <Field label="GitHub URL" name="github_url" type="url" value={form.github_url || ''} onChange={handleChange} placeholder="https://github.com/username" />
          <Field label="LinkedIn URL" name="linkedin_url" type="url" value={form.linkedin_url || ''} onChange={handleChange} placeholder="https://linkedin.com/in/username" />
          <Field label="Twitter / X URL" name="twitter_url" type="url" value={form.twitter_url || ''} onChange={handleChange} placeholder="https://twitter.com/username" />
        </div>

        {/* Resume */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-admin-accent uppercase tracking-wider">Resume</h2>
          <Field
            label="Resume File Path or URL"
            name="resume_url"
            value={form.resume_url || ''}
            onChange={handleChange}
            placeholder="Tanvir Hasan CV.pdf"
            hint="Place your PDF in the frontend/public folder and enter the filename, e.g. MyCV.pdf"
          />
        </div>

        {/* Stats Counters */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-admin-accent uppercase tracking-wider">Stats Counters</h2>
          <p className="text-xs text-text-secondary/60">These numbers appear in the animated stats section on your portfolio.</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Field label="Projects" name="stat_projects" type="number" value={form.stat_projects ?? 15} onChange={e => setForm(p => ({ ...p, stat_projects: Number(e.target.value) }))} />
            <Field label="Technologies" name="stat_technologies" type="number" value={form.stat_technologies ?? 20} onChange={e => setForm(p => ({ ...p, stat_technologies: Number(e.target.value) }))} />
            <Field label="GitHub Repos" name="stat_repos" type="number" value={form.stat_repos ?? 30} onChange={e => setForm(p => ({ ...p, stat_repos: Number(e.target.value) }))} />
            <Field label="Cups of Coffee" name="stat_coffee" type="number" value={form.stat_coffee ?? 999} onChange={e => setForm(p => ({ ...p, stat_coffee: Number(e.target.value) }))} />
          </div>
        </div>

        {/* About Text */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-admin-accent uppercase tracking-wider">About Me Text</h2>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">About Paragraphs</label>
            <textarea
              name="about_text"
              rows={6}
              value={form.about_text || ''}
              onChange={handleChange}
              placeholder="Write about yourself... Separate paragraphs with a blank line."
              className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200 resize-none"
            />
            <p className="mt-1 text-xs text-text-secondary/60">Each paragraph separated by a blank line will show as a separate block on your portfolio.</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-semibold text-dark bg-linear-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? <><Spinner /> Saving...</> : 'Save Settings'}
        </button>
      </form>

      {/* ── Change Email / Password ─────────────────────────── */}
      <div className="mt-10 border-t border-border pt-10">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-text-primary">Login Credentials</h1>
          <p className="text-sm text-text-secondary mt-1">Change your admin email or password. Current password is always required.</p>
        </div>

        {accountError && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-error/10 border border-error/20 mb-5 animate-fade-in">
            <svg className="w-4 h-4 text-error shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm text-error">{accountError}</span>
          </div>
        )}
        {accountSuccess && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-success/10 border border-success/20 mb-5 animate-fade-in">
            <svg className="w-4 h-4 text-success shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm text-success">Credentials updated! Please log in again with your new details.</span>
          </div>
        )}

        <form
          onSubmit={async (e) => {
            e.preventDefault()
            setAccountError(null)
            setAccountSuccess(false)
            if (!account.current_password) return setAccountError('Current password is required.')
            if (!account.new_email && !account.new_password) return setAccountError('Enter a new email or new password.')
            if (account.new_password && account.new_password.length < 8) return setAccountError('New password must be at least 8 characters.')
            if (account.new_password && account.new_password !== account.confirm_password) return setAccountError('New passwords do not match.')
            setAccountSaving(true)
            try {
              await adminUpdateAccount({
                current_password: account.current_password,
                new_email: account.new_email || undefined,
                new_password: account.new_password || undefined,
              })
              setAccountSuccess(true)
              setAccount({ current_password: '', new_email: '', new_password: '', confirm_password: '' })
            } catch (err) {
              setAccountError(err.message)
            } finally {
              setAccountSaving(false)
            }
          }}
          className="glass rounded-2xl p-6 space-y-5"
        >
          <h2 className="text-sm font-semibold text-admin-accent uppercase tracking-wider">Change Credentials</h2>

          <Field
            label="Current Password *"
            name="current_password"
            type="password"
            value={account.current_password}
            onChange={e => setAccount(p => ({ ...p, current_password: e.target.value }))}
            placeholder="••••••••"
          />

          <div className="border-t border-border pt-5 space-y-5">
            <p className="text-xs text-text-secondary/70">Leave blank to keep unchanged.</p>
            <Field
              label="New Email"
              name="new_email"
              type="email"
              value={account.new_email}
              onChange={e => setAccount(p => ({ ...p, new_email: e.target.value }))}
              placeholder="new@email.com"
            />
            <Field
              label="New Password"
              name="new_password"
              type="password"
              value={account.new_password}
              onChange={e => setAccount(p => ({ ...p, new_password: e.target.value }))}
              placeholder="Min 8 characters"
            />
            <Field
              label="Confirm New Password"
              name="confirm_password"
              type="password"
              value={account.confirm_password}
              onChange={e => setAccount(p => ({ ...p, confirm_password: e.target.value }))}
              placeholder="Repeat new password"
            />
          </div>

          <button
            type="submit"
            disabled={accountSaving}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-semibold text-white bg-linear-to-r from-error/80 to-error hover:shadow-xl hover:shadow-error/20 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {accountSaving ? <><Spinner /> Updating...</> : 'Update Credentials'}
          </button>
        </form>
      </div>
    </div>
  )
}
