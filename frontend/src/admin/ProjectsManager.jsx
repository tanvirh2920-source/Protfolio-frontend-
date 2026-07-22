import { useState, useEffect, useCallback } from 'react'
import {
  adminGetProjects,
  adminCreateProject,
  adminUpdateProject,
  adminDeleteProject,
} from '../lib/api'

// ─── Empty form state ────────────────────────────────────────
const EMPTY_FORM = {
  title: '',
  description: '',
  tech_stack: '',
  github_link: '',
  demo_link: '',
  image_url: '',
  featured: false,
}

// ─── Spinner ─────────────────────────────────────────────────
function Spinner() {
  return (
    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  )
}

// ─── Project Form Modal ───────────────────────────────────────
function ProjectFormModal({ project, onClose, onSaved }) {
  const isEdit = Boolean(project)
  const [form, setForm] = useState(
    isEdit
      ? {
          ...project,
          tech_stack: Array.isArray(project.tech_stack)
            ? project.tech_stack.join(', ')
            : project.tech_stack,
        }
      : EMPTY_FORM
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const payload = {
        ...form,
        tech_stack: form.tech_stack
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }
      if (isEdit) {
        await adminUpdateProject(project.id, payload)
      } else {
        await adminCreateProject(payload)
      }
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Close on Escape
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="glass-strong rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-bold text-text-primary">
            {isEdit ? 'Edit Project' : 'Add New Project'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface transition-all duration-200"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-error/10 border border-error/20 animate-fade-in">
              <svg className="w-4 h-4 text-error flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm text-error">{error}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Title <span className="text-error">*</span>
            </label>
            <input
              type="text"
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              placeholder="My Awesome Project"
              className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Description <span className="text-error">*</span>
            </label>
            <textarea
              name="description"
              required
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="A short description of what this project does..."
              className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200 resize-none"
            />
          </div>

          {/* Tech Stack */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Tech Stack <span className="text-error">*</span>
            </label>
            <input
              type="text"
              name="tech_stack"
              required
              value={form.tech_stack}
              onChange={handleChange}
              placeholder="React, Node.js, PostgreSQL"
              className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200"
            />
            <p className="mt-1.5 text-xs text-text-secondary/60">Comma-separated list of technologies</p>
          </div>

          {/* Links row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">GitHub URL</label>
              <input
                type="url"
                name="github_link"
                value={form.github_link}
                onChange={handleChange}
                placeholder="https://github.com/..."
                className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Live Demo URL</label>
              <input
                type="url"
                name="demo_link"
                value={form.demo_link}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200"
              />
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Image URL</label>
            <input
              type="url"
              name="image_url"
              value={form.image_url}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full px-4 py-3 bg-dark-lighter border border-border rounded-xl text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-2 focus:ring-admin-accent/30 focus:border-admin-accent transition-all duration-200"
            />
          </div>

          {/* Featured */}
          <label className="flex items-center gap-3 cursor-pointer group select-none">
            <div className="relative">
              <input
                type="checkbox"
                name="featured"
                checked={form.featured}
                onChange={handleChange}
                className="sr-only"
              />
              <div
                className={`w-11 h-6 rounded-full transition-colors duration-200 ${
                  form.featured ? 'bg-admin-accent' : 'bg-surface'
                } border border-border`}
              />
              <div
                className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                  form.featured ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </div>
            <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
              Mark as Featured
            </span>
          </label>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-medium text-text-secondary border border-border hover:bg-surface hover:text-text-primary transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl text-sm font-semibold text-dark bg-gradient-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? <><Spinner /> Saving...</> : isEdit ? 'Save Changes' : 'Add Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Delete Confirm Dialog ────────────────────────────────────
function DeleteConfirm({ project, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleDelete() {
    setLoading(true)
    setError(null)
    try {
      await adminDeleteProject(project.id)
      onDeleted()
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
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
            <h2 className="text-lg font-bold text-text-primary">Delete Project</h2>
            <p className="text-sm text-text-secondary">This action cannot be undone.</p>
          </div>
        </div>
        <p className="text-sm text-text-secondary mb-5">
          Are you sure you want to delete <span className="font-semibold text-text-primary">{project.title}</span>?
        </p>
        {error && (
          <p className="text-sm text-error mb-4">{error}</p>
        )}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-text-secondary border border-border hover:bg-surface hover:text-text-primary transition-all duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-error hover:bg-error/80 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <><Spinner /> Deleting...</> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────
export default function ProjectsManager() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState(null) // null | { type: 'add' | 'edit' | 'delete', project? }

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await adminGetProjects()
      setProjects(data.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function closeModal() {
    setModal(null)
  }

  function handleSaved() {
    closeModal()
    load()
  }

  function handleDeleted() {
    closeModal()
    load()
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Projects</h1>
          <p className="text-sm text-text-secondary mt-1">
            {loading ? 'Loading...' : `${projects.length} project${projects.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          onClick={() => setModal({ type: 'add' })}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-gradient-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all duration-200 hover:-translate-y-0.5"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Project
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-error/10 border border-error/20 mb-6 animate-fade-in">
          <svg className="w-5 h-5 text-error flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm text-error">{error}</span>
          <button onClick={load} className="ml-auto text-sm text-text-secondary hover:text-text-primary underline">
            Retry
          </button>
        </div>
      )}

      {/* Skeleton */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-2xl p-5 flex items-start gap-4">
              <div className="skeleton w-12 h-12 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-1/3 rounded" />
                <div className="skeleton h-3 w-2/3 rounded" />
                <div className="skeleton h-3 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && projects.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="p-4 rounded-2xl bg-surface mb-4">
            <svg className="w-10 h-10 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </div>
          <h3 className="text-text-primary font-semibold mb-1">No projects yet</h3>
          <p className="text-sm text-text-secondary mb-5">Add your first project to get started.</p>
          <button
            onClick={() => setModal({ type: 'add' })}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-gradient-to-r from-admin-accent to-admin-accent-light hover:shadow-xl hover:shadow-admin-accent/30 transition-all duration-200"
          >
            Add Project
          </button>
        </div>
      )}

      {/* Project List */}
      {!loading && projects.length > 0 && (
        <div className="space-y-4">
          {projects.map((project) => (
            <div
              key={project.id}
              className="glass rounded-2xl p-5 flex items-start gap-4 group hover:border-border-hover transition-all duration-300"
            >
              {/* Color Swatch */}
              <div className="w-12 h-12 rounded-xl flex-shrink-0 bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center text-lg font-bold text-white/60">
                {project.title.charAt(0).toUpperCase()}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-text-primary font-semibold truncate">{project.title}</h3>
                  {project.featured && (
                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-admin-accent/20 text-admin-accent border border-admin-accent/30">
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-sm text-text-secondary mt-0.5 line-clamp-2">{project.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(Array.isArray(project.tech_stack) ? project.tech_stack : []).slice(0, 5).map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 text-xs text-primary-light bg-primary/10 border border-primary/20 rounded-full"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <a
                  href={project.demo_link || project.github_link || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface transition-all duration-200 ${!project.demo_link && !project.github_link ? 'pointer-events-none opacity-30' : ''}`}
                  title="View live"
                  aria-label="View project live"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
                <button
                  onClick={() => setModal({ type: 'edit', project })}
                  className="p-2 rounded-lg text-text-secondary hover:text-admin-accent hover:bg-admin-accent/10 transition-all duration-200"
                  title="Edit project"
                  aria-label="Edit project"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  onClick={() => setModal({ type: 'delete', project })}
                  className="p-2 rounded-lg text-text-secondary hover:text-error hover:bg-error/10 transition-all duration-200"
                  title="Delete project"
                  aria-label="Delete project"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {modal?.type === 'add' && (
        <ProjectFormModal onClose={closeModal} onSaved={handleSaved} />
      )}
      {modal?.type === 'edit' && (
        <ProjectFormModal project={modal.project} onClose={closeModal} onSaved={handleSaved} />
      )}
      {modal?.type === 'delete' && (
        <DeleteConfirm project={modal.project} onClose={closeModal} onDeleted={handleDeleted} />
      )}
    </div>
  )
}
