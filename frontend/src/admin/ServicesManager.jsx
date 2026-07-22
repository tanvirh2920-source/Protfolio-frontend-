import { useState, useEffect, useCallback } from 'react'
import { getServices, adminCreateService, adminUpdateService, adminDeleteService } from '../lib/api'
import { ICON_MAP } from '../components/Services'

const ICON_OPTIONS = Object.keys(ICON_MAP)

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  )
}

function ServiceForm({ initial, onSave, onCancel, saving }) {
  const [title, setTitle]         = useState(initial?.title || '')
  const [description, setDesc]    = useState(initial?.description || '')
  const [iconName, setIconName]   = useState(initial?.icon_name || 'code')
  const [sortOrder, setSortOrder] = useState(initial?.sort_order ?? 0)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !description.trim()) return
    await onSave({ title: title.trim(), description: description.trim(), icon_name: iconName, sort_order: sortOrder })
  }

  return (
    <form onSubmit={handleSubmit} className="glass rounded-xl p-5 space-y-4 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" value={title} onChange={e => setTitle(e.target.value)}
          placeholder="Service title" autoFocus
          className="px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all" />
        <div className="flex gap-2">
          <select value={iconName} onChange={e => setIconName(e.target.value)}
            className="flex-1 px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all">
            {ICON_OPTIONS.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 text-primary shrink-0">
            {ICON_MAP[iconName] || ICON_MAP.code}
          </div>
        </div>
      </div>
      <textarea value={description} onChange={e => setDesc(e.target.value)} rows={3}
        placeholder="Short description of this service..."
        className="w-full px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all resize-none" />
      <div className="flex items-center gap-3">
        <input type="number" value={sortOrder} onChange={e => setSortOrder(Number(e.target.value))}
          placeholder="Sort" className="w-20 px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all" />
        <div className="flex gap-2 ml-auto">
          <button type="submit" disabled={saving || !title.trim() || !description.trim()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-dark bg-admin-accent hover:bg-admin-accent-light transition-all disabled:opacity-50">
            {saving ? <Spinner /> : null}
            {initial ? 'Update' : 'Add'}
          </button>
          <button type="button" onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm text-text-secondary border border-border hover:bg-surface hover:text-text-primary transition-all">
            Cancel
          </button>
        </div>
      </div>
    </form>
  )
}

function DeleteConfirm({ item, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)

  async function handle() {
    setLoading(true)
    try { await adminDeleteService(item.id); onDeleted() }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl w-full max-w-sm p-6 animate-fade-in">
        <h3 className="font-bold text-text-primary mb-2">Delete Service</h3>
        <p className="text-sm text-text-secondary mb-5">
          Remove <span className="font-semibold text-text-primary">"{item.title}"</span>? This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm border border-border text-text-secondary hover:bg-surface hover:text-text-primary transition-all">Cancel</button>
          <button onClick={handle} disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-error hover:bg-error/80 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <Spinner /> : null} Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ServicesManager() {
  const [items, setItems]             = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)
  const [showAdd, setShowAdd]         = useState(false)
  const [editId, setEditId]           = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving, setSaving]           = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try { const { data } = await getServices(); setItems(data) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function handleAdd(data) {
    setSaving(true)
    try { await adminCreateService(data); setShowAdd(false); load() }
    catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  async function handleEdit(item, data) {
    setSaving(true)
    try { await adminUpdateService(item.id, data); setEditId(null); load() }
    catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Services</h1>
          <p className="text-sm text-text-secondary mt-1">
            {loading ? 'Loading...' : `${items.length} service${items.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button onClick={() => { setShowAdd(true); setEditId(null) }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-linear-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all duration-200 hover:-translate-y-0.5">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Service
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
          <ServiceForm onSave={handleAdd} onCancel={() => setShowAdd(false)} saving={saving} />
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 flex items-center gap-3">
              <div className="skeleton w-10 h-10 rounded-lg" />
              <div className="skeleton h-4 w-1/3 rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && items.length === 0 && !showAdd && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="p-4 rounded-2xl bg-surface mb-4">
            <svg className="w-10 h-10 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          </div>
          <h3 className="text-text-primary font-semibold mb-1">No services yet</h3>
          <p className="text-sm text-text-secondary mb-5">Add your services to display them on your portfolio.</p>
          <button onClick={() => setShowAdd(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-linear-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all">
            Add First Service
          </button>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="space-y-2">
          {items.map(item => (
            <div key={item.id}>
              {editId === item.id ? (
                <ServiceForm initial={item} onSave={data => handleEdit(item, data)} onCancel={() => setEditId(null)} saving={saving} />
              ) : (
                <div className="glass rounded-xl px-5 py-3.5 flex items-center gap-3 group hover:border-border-hover transition-all duration-200">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                    {ICON_MAP[item.icon_name] || ICON_MAP.code}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm text-text-primary font-medium">{item.title}</span>
                    <p className="text-xs text-text-secondary/50 truncate">{item.description}</p>
                  </div>
                  <span className="text-xs text-text-secondary/60 px-2 py-0.5 rounded-full bg-surface">{item.icon_name}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button onClick={() => { setEditId(item.id); setShowAdd(false) }}
                      className="p-1.5 rounded-lg text-text-secondary hover:text-admin-accent hover:bg-admin-accent/10 transition-all" aria-label="Edit">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button onClick={() => setDeleteTarget(item)}
                      className="p-1.5 rounded-lg text-text-secondary hover:text-error hover:bg-error/10 transition-all" aria-label="Delete">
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
