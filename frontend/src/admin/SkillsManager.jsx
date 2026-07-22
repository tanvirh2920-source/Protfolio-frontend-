import { useState, useEffect, useCallback } from 'react'
import { getSkills, adminCreateSkill, adminUpdateSkill, adminDeleteSkill } from '../lib/api'

const PRESET_CATEGORIES = ['Frontend', 'Backend', 'Database & Tools', 'DevOps', 'Mobile', 'Other']

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  )
}

// ─── Inline Skill Form (add/edit row) ────────────────────────
function SkillForm({ initial, onSave, onCancel, saving }) {
  const [name,     setName]     = useState(initial?.name     || '')
  const [category, setCategory] = useState(initial?.category || 'Frontend')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    await onSave({ name: name.trim(), category, sort_order: initial?.sort_order ?? 0 })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3 p-4 glass rounded-xl animate-fade-in">
      <input
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Skill name"
        autoFocus
        className="flex-1 min-w-[140px] px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all"
      />
      <select
        value={category}
        onChange={e => setCategory(e.target.value)}
        className="px-3 py-2 bg-dark-lighter border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all"
      >
        {PRESET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
      <div className="flex gap-2">
        <button type="submit" disabled={saving || !name.trim()}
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

// ─── Delete confirm ───────────────────────────────────────────
function DeleteConfirm({ skill, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)

  async function handle() {
    setLoading(true)
    try {
      await adminDeleteSkill(skill.id)
      onDeleted()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl w-full max-w-sm p-6 animate-fade-in">
        <h3 className="font-bold text-text-primary mb-2">Delete Skill</h3>
        <p className="text-sm text-text-secondary mb-5">
          Remove <span className="font-semibold text-text-primary">"{skill.name}"</span>? This cannot be undone.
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

// ─── Main Component ───────────────────────────────────────────
export default function SkillsManager() {
  const [skills,      setSkills]      = useState([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState(null)
  const [showAdd,     setShowAdd]     = useState(false)
  const [editId,      setEditId]      = useState(null)
  const [deleteTarget,setDeleteTarget]= useState(null)
  const [saving,      setSaving]      = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await getSkills()
      setSkills(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  // Group by category for display
  const grouped = skills.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = []
    acc[s.category].push(s)
    return acc
  }, {})

  async function handleAdd(data) {
    setSaving(true)
    try {
      await adminCreateSkill(data)
      setShowAdd(false)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleEdit(skill, data) {
    setSaving(true)
    try {
      await adminUpdateSkill(skill.id, data)
      setEditId(null)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Skills</h1>
          <p className="text-sm text-text-secondary mt-1">
            {loading ? 'Loading...' : `${skills.length} skill${skills.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button onClick={() => { setShowAdd(true); setEditId(null) }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-gradient-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all duration-200 hover:-translate-y-0.5">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Skill
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-error/10 border border-error/20 mb-6">
          <span className="text-sm text-error">{error}</span>
          <button onClick={load} className="ml-auto text-xs text-text-secondary underline">Retry</button>
        </div>
      )}

      {/* Add form */}
      {showAdd && (
        <div className="mb-6">
          <SkillForm onSave={handleAdd} onCancel={() => setShowAdd(false)} saving={saving} />
        </div>
      )}

      {/* Skeleton */}
      {loading && (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 flex items-center gap-3">
              <div className="skeleton h-4 w-24 rounded" />
              <div className="skeleton h-5 w-20 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && skills.length === 0 && !showAdd && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="p-4 rounded-2xl bg-surface mb-4">
            <svg className="w-10 h-10 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="text-text-primary font-semibold mb-1">No skills yet</h3>
          <p className="text-sm text-text-secondary mb-5">Add skills to display them on your portfolio.</p>
          <button onClick={() => setShowAdd(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-gradient-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all">
            Add First Skill
          </button>
        </div>
      )}

      {/* Skills grouped by category */}
      {!loading && Object.entries(grouped).map(([category, catSkills]) => (
        <div key={category} className="mb-8">
          <h2 className="text-xs font-semibold text-admin-accent uppercase tracking-wider mb-3 px-1">{category}</h2>
          <div className="space-y-2">
            {catSkills.map(skill => (
              <div key={skill.id}>
                {editId === skill.id ? (
                  <SkillForm
                    initial={skill}
                    onSave={data => handleEdit(skill, data)}
                    onCancel={() => setEditId(null)}
                    saving={saving}
                  />
                ) : (
                  <div className="glass rounded-xl px-5 py-3.5 flex items-center gap-3 group hover:border-border-hover transition-all duration-200">
                    <div className="w-2 h-2 rounded-full bg-gradient-to-r from-primary to-accent flex-shrink-0" />
                    <span className="flex-1 text-sm text-text-primary">{skill.name}</span>
                    <span className="text-xs text-text-secondary/60 px-2 py-0.5 rounded-full bg-surface">{skill.category}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button onClick={() => { setEditId(skill.id); setShowAdd(false) }}
                        className="p-1.5 rounded-lg text-text-secondary hover:text-admin-accent hover:bg-admin-accent/10 transition-all"
                        aria-label="Edit skill">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button onClick={() => setDeleteTarget(skill)}
                        className="p-1.5 rounded-lg text-text-secondary hover:text-error hover:bg-error/10 transition-all"
                        aria-label="Delete skill">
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
        </div>
      ))}

      {deleteTarget && (
        <DeleteConfirm
          skill={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => { setDeleteTarget(null); load() }}
        />
      )}
    </div>
  )
}
