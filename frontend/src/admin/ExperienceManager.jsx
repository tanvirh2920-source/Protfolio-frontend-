import { useState, useEffect, useCallback } from 'react'
import { getExperience, adminCreateExperience, adminUpdateExperience, adminDeleteExperience } from '../lib/api'

function Spinner() {
  return (
    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  )
}

// ─── Modal Form ──────────────────────────────────────────────
function ExperienceFormModal({ experience, onClose, onSaved }) {
  const isEdit = Boolean(experience)
  const [form, setForm] = useState(
    isEdit
      ? {
          ...experience,
          description_text: Array.isArray(experience.description)
            ? experience.description.join('\n')
            : experience.description || '',
        }
      : { role: '', company: '', period: '', description_text: '', current: false, sort_order: 0 }
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null); setLoading(true)
    try {
      const payload = {
        role: form.role,
        company: form.company,
        period: form.period,
        description: form.description_text.split('\n').map(l => l.trim()).filter(Boolean),
        current: form.current,
        sort_order: form.sort_order ?? 0,
      }
      if (isEdit) await adminUpdateExperience(experience.id, payload)
      else await adminCreateExperience(payload)
      onSaved()
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="glass-strong rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-bold text-text-primary">{isEdit ? 'Edit Experience' : 'Add Experience'}</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface transition-all" aria-label="Close">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-error/10 border border-error/20 animate-fade-in">
              <span className="text-sm text-error">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Role <span className="text-error">*</span></label>
              <input type="text" name="role" required value={form.role} onChange={handleChange}
                placeholder="Full-Stack Web Developer"
                className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Company <span className="text-error">*</span></label>
              <input type="text" name="company" required value={form.company} onChange={handleChange}
                placeholder="Company Name"
                className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Period <span className="text-error">*</span></label>
              <input type="text" name="period" required value={form.period} onChange={handleChange}
                placeholder="2024 – Present"
                className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Sort Order</label>
              <input type="number" name="sort_order" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: Number(e.target.value) }))}
                className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Description (one bullet per line)</label>
            <textarea name="description_text" rows={4} value={form.description_text} onChange={handleChange}
              placeholder="Building end-to-end web applications&#10;Designing responsive UIs&#10;Collaborating with clients"
              className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200 resize-none" />
            <p className="mt-1 text-xs text-text-secondary/60">Each line becomes a bullet point</p>
          </div>

          {/* Current toggle */}
          <label className="flex items-center gap-3 cursor-pointer group select-none">
            <div className="relative">
              <input type="checkbox" name="current" checked={form.current} onChange={handleChange} className="sr-only" />
              <div className={`w-11 h-6 rounded-full transition-colors duration-200 ${form.current ? 'bg-admin-accent' : 'bg-surface'} border border-border`} />
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${form.current ? 'translate-x-6' : 'translate-x-1'}`} />
            </div>
            <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">Current Position</span>
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-medium text-text-secondary border border-border hover:bg-surface hover:text-text-primary transition-all duration-200">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-3 rounded-xl text-sm font-semibold text-dark bg-linear-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {loading ? <><Spinner /> Saving...</> : isEdit ? 'Save Changes' : 'Add Experience'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Delete Confirm ──────────────────────────────────────────
function DeleteConfirm({ item, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handle() {
    setLoading(true); setError(null)
    try { await adminDeleteExperience(item.id); onDeleted() }
    catch (err) { setError(err.message); setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl w-full max-w-md p-6 animate-fade-in">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 rounded-xl bg-error/10 border border-error/20">
            <svg className="w-6 h-6 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-primary">Delete Experience</h2>
            <p className="text-sm text-text-secondary">This action cannot be undone.</p>
          </div>
        </div>
        <p className="text-sm text-text-secondary mb-5">
          Delete <span className="font-semibold text-text-primary">{item.role}</span> at {item.company}?
        </p>
        {error && <p className="text-sm text-error mb-4">{error}</p>}
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium text-text-secondary border border-border hover:bg-surface hover:text-text-primary transition-all">Cancel</button>
          <button onClick={handle} disabled={loading} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-error hover:bg-error/80 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <><Spinner /> Deleting...</> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main ────────────────────────────────────────────────────
export default function ExperienceManager() {
  const [items, setItems]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [modal, setModal]     = useState(null) // null | { type: 'add'|'edit'|'delete', item? }

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try { const { data } = await getExperience(); setItems(data) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Experience</h1>
          <p className="text-sm text-text-secondary mt-1">
            {loading ? 'Loading...' : `${items.length} entr${items.length !== 1 ? 'ies' : 'y'}`}
          </p>
        </div>
        <button onClick={() => setModal({ type: 'add' })}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-linear-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all duration-200 hover:-translate-y-0.5">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Experience
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-error/10 border border-error/20 mb-6">
          <span className="text-sm text-error">{error}</span>
          <button onClick={load} className="ml-auto text-sm text-text-secondary underline">Retry</button>
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass rounded-2xl p-5 flex items-start gap-4">
              <div className="skeleton w-12 h-12 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-1/3 rounded" />
                <div className="skeleton h-3 w-1/4 rounded" />
                <div className="skeleton h-3 w-2/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="p-4 rounded-2xl bg-surface mb-4">
            <svg className="w-10 h-10 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-text-primary font-semibold mb-1">No experience yet</h3>
          <p className="text-sm text-text-secondary mb-5">Add your work experience here.</p>
          <button onClick={() => setModal({ type: 'add' })}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-linear-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all">
            Add First Entry
          </button>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="space-y-4">
          {items.map(item => (
            <div key={item.id} className="glass rounded-2xl p-5 flex items-start gap-4 group hover:border-border-hover transition-all duration-300">
              <div className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center text-lg font-bold ${
                item.current
                  ? 'bg-linear-to-br from-primary/30 to-accent/30 text-primary'
                  : 'bg-linear-to-br from-surface to-surface text-text-secondary/60'
              }`}>
                {item.role.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-text-primary font-semibold truncate">{item.role}</h3>
                  {item.current && (
                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-primary/20 text-primary-light border border-primary/30">Current</span>
                  )}
                </div>
                <p className="text-sm text-text-secondary mt-0.5">{item.company} · {item.period}</p>
                {Array.isArray(item.description) && item.description.length > 0 && (
                  <p className="text-xs text-text-secondary/50 mt-1 truncate">{item.description[0]}...</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <button onClick={() => setModal({ type: 'edit', item })}
                  className="p-2 rounded-lg text-text-secondary hover:text-admin-accent hover:bg-admin-accent/10 transition-all" aria-label="Edit">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button onClick={() => setModal({ type: 'delete', item })}
                  className="p-2 rounded-lg text-text-secondary hover:text-error hover:bg-error/10 transition-all" aria-label="Delete">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal?.type === 'add' && <ExperienceFormModal onClose={() => setModal(null)} onSaved={() => { setModal(null); load() }} />}
      {modal?.type === 'edit' && <ExperienceFormModal experience={modal.item} onClose={() => setModal(null)} onSaved={() => { setModal(null); load() }} />}
      {modal?.type === 'delete' && <DeleteConfirm item={modal.item} onClose={() => setModal(null)} onDeleted={() => { setModal(null); load() }} />}
    </div>
  )
}
