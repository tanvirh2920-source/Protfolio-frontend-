import { useState, useEffect, useCallback } from 'react'
import { getEducation, adminCreateEducation, adminUpdateEducation, adminDeleteEducation } from '../lib/api'

const PRESET_STATUSES = ['Undergraduate', 'Graduate', 'Postgraduate', 'Diploma', 'Certificate', 'Ongoing', 'Completed']

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  )
}

function EducationForm({ initial, onSave, onCancel, saving }) {
  const [institution, setInstitution] = useState(initial?.institution || '')
  const [degree, setDegree]           = useState(initial?.degree || '')
  const [period, setPeriod]           = useState(initial?.period || '')
  const [status, setStatus]           = useState(initial?.status || 'Undergraduate')
  const [sortOrder, setSortOrder]     = useState(initial?.sort_order ?? 0)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!institution.trim() || !degree.trim() || !period.trim()) return
    await onSave({ institution: institution.trim(), degree: degree.trim(), period: period.trim(), status, sort_order: sortOrder })
  }

  return (
    <form onSubmit={handleSubmit} className="glass rounded-xl p-5 space-y-4 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text" value={institution} onChange={e => setInstitution(e.target.value)}
          placeholder="Institution name" autoFocus
          className="px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all"
        />
        <input
          type="text" value={degree} onChange={e => setDegree(e.target.value)}
          placeholder="Degree / Course"
          className="px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text" value={period} onChange={e => setPeriod(e.target.value)}
          placeholder="e.g. 2021 – 2025"
          className="px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all"
        />
        <select
          value={status} onChange={e => setStatus(e.target.value)}
          className="px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all"
        >
          {PRESET_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <input
          type="number" value={sortOrder} onChange={e => setSortOrder(Number(e.target.value))}
          placeholder="Sort order"
          className="px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all"
        />
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={saving || !institution.trim() || !degree.trim() || !period.trim()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-dark bg-admin-accent hover:bg-admin-accent-light transition-all disabled:opacity-50">
          {saving ? <Spinner /> : null}
          {initial ? 'Update' : 'Add'}
        </button>
        <button type="button" onClick={onCancel}
          className="px-4 py-2 rounded-lg text-sm text-text-secondary border border-border hover:bg-surface hover:text-text-primary transition-all">
          Cancel
        </button>
      </div>
    </form>
  )
}

function DeleteConfirm({ item, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)

  async function handle() {
    setLoading(true)
    try { await adminDeleteEducation(item.id); onDeleted() }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl w-full max-w-sm p-6 animate-fade-in">
        <h3 className="font-bold text-text-primary mb-2">Delete Education</h3>
        <p className="text-sm text-text-secondary mb-5">
          Remove <span className="font-semibold text-text-primary">"{item.institution}"</span>? This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm border border-border text-text-secondary hover:bg-surface hover:text-text-primary transition-all">
            Cancel
          </button>
          <button onClick={handle} disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-error hover:bg-error/80 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <Spinner /> : null} Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default function EducationManager() {
  const [items, setItems]             = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)
  const [showAdd, setShowAdd]         = useState(false)
  const [editId, setEditId]           = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving, setSaving]           = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try { const { data } = await getEducation(); setItems(data) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function handleAdd(data) {
    setSaving(true)
    try { await adminCreateEducation(data); setShowAdd(false); load() }
    catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  async function handleEdit(item, data) {
    setSaving(true)
    try { await adminUpdateEducation(item.id, data); setEditId(null); load() }
    catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Education</h1>
          <p className="text-sm text-text-secondary mt-1">
            {loading ? 'Loading...' : `${items.length} entr${items.length !== 1 ? 'ies' : 'y'}`}
          </p>
        </div>
        <button onClick={() => { setShowAdd(true); setEditId(null) }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-linear-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all duration-200 hover:-translate-y-0.5">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Education
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-error/10 border border-error/20 mb-6">
          <span className="text-sm text-error">{error}</span>
          <button onClick={load} className="ml-auto text-xs text-text-secondary underline">Retry</button>
        </div>
      )}

      {showAdd && (
        <div className="mb-6">
          <EducationForm onSave={handleAdd} onCancel={() => setShowAdd(false)} saving={saving} />
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 flex items-center gap-3">
              <div className="skeleton h-4 w-32 rounded" />
              <div className="skeleton h-5 w-24 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {!loading && items.length === 0 && !showAdd && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="p-4 rounded-2xl bg-surface mb-4">
            <svg className="w-10 h-10 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84" />
            </svg>
          </div>
          <h3 className="text-text-primary font-semibold mb-1">No education entries yet</h3>
          <p className="text-sm text-text-secondary mb-5">Add your education to display on your portfolio.</p>
          <button onClick={() => setShowAdd(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-linear-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all">
            Add First Entry
          </button>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="space-y-2">
          {items.map(item => (
            <div key={item.id}>
              {editId === item.id ? (
                <EducationForm
                  initial={item}
                  onSave={data => handleEdit(item, data)}
                  onCancel={() => setEditId(null)}
                  saving={saving}
                />
              ) : (
                <div className="glass rounded-xl px-5 py-3.5 flex items-center gap-3 group hover:border-border-hover transition-all duration-200">
                  <div className="w-2 h-2 rounded-full bg-linear-to-r from-primary to-accent shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm text-text-primary font-medium">{item.institution}</span>
                    <span className="text-xs text-text-secondary/60 ml-2">— {item.degree}</span>
                  </div>
                  <span className="text-xs text-text-secondary/60 px-2 py-0.5 rounded-full bg-surface">{item.period}</span>
                  {item.status && (
                    <span className="text-xs text-success/80 px-2 py-0.5 rounded-full bg-success/10 border border-success/20">{item.status}</span>
                  )}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button onClick={() => { setEditId(item.id); setShowAdd(false) }}
                      className="p-1.5 rounded-lg text-text-secondary hover:text-admin-accent hover:bg-admin-accent/10 transition-all"
                      aria-label="Edit">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button onClick={() => setDeleteTarget(item)}
                      className="p-1.5 rounded-lg text-text-secondary hover:text-error hover:bg-error/10 transition-all"
                      aria-label="Delete">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <DeleteConfirm item={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={() => { setDeleteTarget(null); load() }} />
      )}
    </div>
  )
}
