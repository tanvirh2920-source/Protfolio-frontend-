import { useState, useEffect, useCallback } from 'react'
import { adminGetMessages, adminToggleRead, adminDeleteMessage } from '../lib/api'

// ─── Helpers ──────────────────────────────────────────────────
function formatDate(iso) {
  const date = new Date(iso)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ─── Spinner ─────────────────────────────────────────────────
function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  )
}

// ─── Delete Confirm Dialog ────────────────────────────────────
function DeleteConfirm({ message, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleDelete() {
    setLoading(true)
    setError(null)
    try {
      await adminDeleteMessage(message.id)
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
            <h2 className="text-lg font-bold text-text-primary">Delete Message</h2>
            <p className="text-sm text-text-secondary">This action cannot be undone.</p>
          </div>
        </div>
        <p className="text-sm text-text-secondary mb-5">
          Delete message from <span className="font-semibold text-text-primary">{message.name}</span>?
        </p>
        {error && <p className="text-sm text-error mb-4">{error}</p>}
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

// ─── Message Card ─────────────────────────────────────────────
function MessageCard({ message, onToggleRead, onDelete, toggling }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className={`glass rounded-2xl p-5 transition-all duration-300 group ${
        !message.read ? 'border-primary/20 bg-primary/5' : ''
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full flex-shrink-0 bg-gradient-to-br from-primary/40 to-secondary/40 flex items-center justify-center text-sm font-bold text-white/80">
          {message.name.charAt(0).toUpperCase()}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-text-primary">{message.name}</span>
                {!message.read && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-primary/20 text-primary-light border border-primary/30">
                    New
                  </span>
                )}
              </div>
              <a
                href={`mailto:${message.email}`}
                className="text-xs text-text-secondary hover:text-primary-light transition-colors"
              >
                {message.email}
              </a>
            </div>
            <span className="text-xs text-text-secondary whitespace-nowrap flex-shrink-0">
              {formatDate(message.created_at)}
            </span>
          </div>

          {/* Message body */}
          <div className="mt-2">
            <p
              className={`text-sm text-text-secondary leading-relaxed whitespace-pre-wrap ${
                !expanded ? 'line-clamp-2' : ''
              }`}
            >
              {message.message}
            </p>
            {message.message.length > 120 && (
              <button
                onClick={() => setExpanded((p) => !p)}
                className="mt-1 text-xs text-primary-light hover:text-primary transition-colors"
              >
                {expanded ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {/* Reply via email */}
          <a
            href={`mailto:${message.email}?subject=Re: Your message`}
            className="p-2 rounded-lg text-text-secondary hover:text-accent hover:bg-accent/10 transition-all duration-200"
            title="Reply by email"
            aria-label="Reply by email"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </a>
          {/* Toggle read/unread */}
          <button
            onClick={() => onToggleRead(message)}
            disabled={toggling === message.id}
            className="p-2 rounded-lg text-text-secondary hover:text-admin-accent hover:bg-admin-accent/10 transition-all duration-200 disabled:opacity-50"
            title={message.read ? 'Mark as unread' : 'Mark as read'}
            aria-label={message.read ? 'Mark as unread' : 'Mark as read'}
          >
            {toggling === message.id ? (
              <Spinner />
            ) : message.read ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
              </svg>
            )}
          </button>
          {/* Delete */}
          <button
            onClick={() => onDelete(message)}
            className="p-2 rounded-lg text-text-secondary hover:text-error hover:bg-error/10 transition-all duration-200"
            title="Delete message"
            aria-label="Delete message"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────
export default function MessagesInbox({ onUpdateUnread }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all') // 'all' | 'unread' | 'read'
  const [toggling, setToggling] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await adminGetMessages()
      setMessages(data.data)
      onUpdateUnread?.(data.data.filter((m) => !m.read).length)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [onUpdateUnread])

  useEffect(() => {
    load()
  }, [load])

  async function handleToggleRead(message) {
    setToggling(message.id)
    try {
      await adminToggleRead(message.id)
      setMessages((prev) =>
        prev.map((m) => (m.id === message.id ? { ...m, read: !m.read } : m))
      )
      onUpdateUnread?.(
        messages.filter((m) => (m.id === message.id ? message.read : !m.read)).length
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setToggling(null)
    }
  }

  function handleDeleteRequest(message) {
    setDeleteTarget(message)
  }

  function handleDeleted() {
    const updated = messages.filter((m) => m.id !== deleteTarget.id)
    setMessages(updated)
    onUpdateUnread?.(updated.filter((m) => !m.read).length)
    setDeleteTarget(null)
  }

  const filtered = messages.filter((m) => {
    if (filter === 'unread') return !m.read
    if (filter === 'read') return m.read
    return true
  })

  const unreadCount = messages.filter((m) => !m.read).length

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Messages</h1>
          <p className="text-sm text-text-secondary mt-1">
            {loading
              ? 'Loading...'
              : `${messages.length} total · ${unreadCount} unread`}
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-text-secondary border border-border hover:bg-surface hover:text-text-primary transition-all duration-200"
          aria-label="Refresh messages"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 glass rounded-xl mb-6 w-fit">
        {[
          { id: 'all', label: 'All', count: messages.length },
          { id: 'unread', label: 'Unread', count: unreadCount },
          { id: 'read', label: 'Read', count: messages.length - unreadCount },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              filter === tab.id
                ? 'bg-admin-accent text-dark shadow'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface'
            }`}
          >
            {tab.label}
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full ${
                filter === tab.id ? 'bg-dark/20 text-dark' : 'bg-surface text-text-secondary'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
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
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass rounded-2xl p-5 flex items-start gap-4">
              <div className="skeleton w-10 h-10 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-1/4 rounded" />
                <div className="skeleton h-3 w-1/3 rounded" />
                <div className="skeleton h-3 w-3/4 rounded" />
                <div className="skeleton h-3 w-2/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="p-4 rounded-2xl bg-surface mb-4">
            <svg className="w-10 h-10 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-text-primary font-semibold mb-1">
            {filter === 'all' ? 'No messages yet' : `No ${filter} messages`}
          </h3>
          <p className="text-sm text-text-secondary">
            {filter === 'all'
              ? 'Messages from your contact form will appear here.'
              : `Switch to "All" to see all messages.`}
          </p>
        </div>
      )}

      {/* Message List */}
      {!loading && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((message) => (
            <MessageCard
              key={message.id}
              message={message}
              onToggleRead={handleToggleRead}
              onDelete={handleDeleteRequest}
              toggling={toggling}
            />
          ))}
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <DeleteConfirm
          message={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}
