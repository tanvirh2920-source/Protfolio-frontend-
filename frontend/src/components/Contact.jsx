import { useState, useEffect, useRef } from 'react'
import { submitMessage } from '../lib/api'
import { useSettings } from '../lib/SettingsContext'

export default function Contact() {
  const [form,       setForm]       = useState({ name: '', email: '', message: '' })
  const [errors,     setErrors]     = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [success,    setSuccess]    = useState(false)
  const [apiError,   setApiError]   = useState(null)
  const { settings } = useSettings()
  const sectionRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.1 }
    )
    sectionRef.current?.querySelectorAll('.reveal')?.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  function validate() {
    const errs = {}
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'At least 2 characters.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Valid email required.'
    if (!form.message.trim() || form.message.trim().length < 10) errs.message = 'At least 10 characters.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError(null)
    if (!validate()) return
    setSubmitting(true)
    try {
      await submitMessage(form)
      setSuccess(true)
      setForm({ name: '', email: '', message: '' })
      setTimeout(() => setSuccess(false), 5000)
    } catch (err) {
      setApiError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const email    = settings?.email    || 'tanvir8817@gmail.com'
  const location = settings?.location || 'Dhaka, Bangladesh'

  const fieldClass = (f) =>
    `w-full bg-transparent border-b py-3 text-text-primary placeholder:text-text-secondary/30 focus:outline-none transition-colors duration-300 text-sm ${
      errors[f] ? 'border-error/50' : 'border-white/10 focus:border-primary'
    }`

  return (
    <section id="contact" ref={sectionRef} className="py-28 px-6 relative">
      <div className="max-w-6xl mx-auto">

        {/* Section label */}
        <div className="reveal flex items-center gap-4 mb-16">
          <span className="text-primary text-sm font-mono">08.</span>
          <h2 className="text-2xl md:text-3xl font-black text-text-primary">Get In Touch</h2>
          <div className="flex-1 h-px bg-white/5 max-w-xs" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">

          {/* Left — info */}
          <div className="reveal space-y-10">
            <p className="text-text-secondary leading-relaxed text-base lg:text-lg">
              I'm currently open to new opportunities and collaborations.
              Whether you have a project in mind or just want to say hello — my inbox is always open.
            </p>

            <div className="space-y-6">
              <div>
                <p className="text-xs font-mono text-primary tracking-widest uppercase mb-1">Email</p>
                <a href={`mailto:${email}`}
                  className="text-text-primary hover:text-primary transition-colors duration-300 text-sm">
                  {email}
                </a>
              </div>
              <div>
                <p className="text-xs font-mono text-primary tracking-widest uppercase mb-1">Location</p>
                <p className="text-text-secondary text-sm">{location}</p>
              </div>
            </div>

            {/* Availability badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-success/20 bg-success/5">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-success text-xs font-mono">Available for opportunities</span>
            </div>
          </div>

          {/* Right — form */}
          <div className="reveal" style={{ transitionDelay: '100ms' }}>
            {success && (
              <div className="mb-6 px-4 py-3 rounded-xl bg-success/10 border border-success/20 text-sm text-success">
                Message sent! I'll get back to you soon.
              </div>
            )}
            {apiError && (
              <div className="mb-6 px-4 py-3 rounded-xl bg-error/10 border border-error/20 text-sm text-error">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <input id="c-name" type="text" placeholder="Your name"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className={fieldClass('name')} />
                {errors.name && <p className="text-error text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <input id="c-email" type="email" placeholder="your@email.com"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className={fieldClass('email')} />
                {errors.email && <p className="text-error text-xs mt-1">{errors.email}</p>}
              </div>
              <div>
                <textarea id="c-msg" rows={4} placeholder="Tell me about your project..."
                  value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                  className={`${fieldClass('message')} resize-none`} />
                {errors.message && <p className="text-error text-xs mt-1">{errors.message}</p>}
              </div>

              <button type="submit" disabled={submitting}
                className="flex items-center gap-3 px-8 py-3.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed">
                {submitting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
