import { useEffect, useMemo, useState } from 'react'
import { Activity, AlertCircle, CheckCircle2, Clock3, Plus, Search, ShieldAlert, Trash2, RefreshCw, Ticket, X } from 'lucide-react'
import { getIncidents, getStats, createIncident, updateIncident, deleteIncident } from './api'

const emptyForm = { title: '', description: '', category: 'NETWORK', severity: 'MEDIUM', reporter: '' }
const pretty = value => (value || '').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase())

function App() {
  const [incidents, setIncidents] = useState([])
  const [stats, setStats] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0 })
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      const [items, summary] = await Promise.all([getIncidents(), getStats()])
      setIncidents(items)
      setStats(summary)
      setError('')
    } catch {
      setError('Cannot reach the backend. Start Spring Boot on port 8080 and refresh.')
    }
  }

  useEffect(() => { load() }, [])

  const visible = useMemo(() => incidents.filter(item => {
    const matchesStatus = filter === 'ALL' || item.status === filter
    const text = `${item.title} ${item.description} ${item.category} ${item.assignedTeam}`.toLowerCase()
    return matchesStatus && text.includes(query.toLowerCase())
  }), [incidents, filter, query])

  function openCreate() {
    setEditing(null); setForm(emptyForm); setShowForm(true)
  }

  function openEdit(item) {
    setEditing(item.id)
    setForm({ title: item.title, description: item.description, category: item.category, severity: item.severity, reporter: item.reporter || '' })
    setShowForm(true)
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const payload = { ...form, status: editing ? incidents.find(i => i.id === editing)?.status || 'OPEN' : 'OPEN' }
      if (editing) await updateIncident(editing, payload)
      else await createIncident(payload)
      setShowForm(false); setForm(emptyForm); setEditing(null)
      await load()
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to save incident. Please try again.')
    } finally { setBusy(false) }
  }

  async function changeStatus(item, status) {
    try {
      await updateIncident(item.id, {
        title: item.title, description: item.description, category: item.category,
        severity: item.severity, reporter: item.reporter, status
      })
      await load()
    } catch { setError('Could not update incident status.') }
  }

  async function remove(item) {
    if (!window.confirm(`Delete incident "${item.title}"?`)) return
    try { await deleteIncident(item.id); await load() }
    catch { setError('Could not delete incident.') }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Activity size={21}/></div><span>Resolve<span className="brand-accent">X</span></span></div>
        <div className="side-label">WORKSPACE</div>
        <div className="nav-item active"><Ticket size={18}/> Incident overview</div>
        <div className="side-label side-label-bottom">SYSTEM</div>
        <div className="side-note"><ShieldAlert size={17}/><span>Starter workspace<br/><small>Local development mode</small></span></div>
        <div className="sidebar-footer">RESOLVEX · PORTFOLIO PROJECT</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><div className="eyebrow">OPERATIONS / INCIDENTS</div><h1>Incident overview</h1><p className="subheading">Monitor, prioritize and resolve service requests.</p></div>
          <button className="primary-btn" onClick={openCreate}><Plus size={17}/> New incident</button>
        </header>

        {error && <div className="error-banner"><AlertCircle size={17}/>{error}<button onClick={load} className="text-button">Retry</button></div>}

        <section className="stats-grid">
          <StatCard label="Total incidents" value={stats.total} icon={<Ticket/>} tone="blue"/>
          <StatCard label="Open" value={stats.open} icon={<AlertCircle/>} tone="orange"/>
          <StatCard label="In progress" value={stats.inProgress} icon={<Clock3/>} tone="purple"/>
          <StatCard label="Resolved" value={stats.resolved} icon={<CheckCircle2/>} tone="green"/>
        </section>

        <section className="content-card">
          <div className="section-heading"><div><h2>Service incidents</h2><p>Review and manage reported issues.</p></div><button className="icon-btn" title="Refresh" onClick={load}><RefreshCw size={17}/></button></div>
          <div className="toolbar">
            <div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search incidents, teams or categories..."/></div>
            <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter incidents">
              <option value="ALL">All statuses</option><option value="OPEN">Open</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option>
            </select>
          </div>

          <div className="table-wrap">
            <table>
              <thead><tr><th>INCIDENT</th><th>CATEGORY</th><th>PRIORITY</th><th>ASSIGNED TEAM</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
              <tbody>
                {visible.map(item => <tr key={item.id}>
                  <td><div className="incident-title">#{item.id} · {item.title}</div><div className="muted small">{item.reporter || 'Anonymous'} · {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</div></td>
                  <td>{pretty(item.category)}</td>
                  <td><span className={`priority ${item.priority?.toLowerCase()}`}>{item.priority}</span></td>
                  <td>{item.assignedTeam}</td>
                  <td><select className={`status-select ${item.status.toLowerCase()}`} value={item.status} onChange={e => changeStatus(item, e.target.value)}><option value="OPEN">Open</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select></td>
                  <td><div className="actions"><button className="small-action" onClick={() => openEdit(item)}>Edit</button><button className="delete-action" title="Delete" onClick={() => remove(item)}><Trash2 size={15}/></button></div></td>
                </tr>)}
                {visible.length === 0 && <tr><td colSpan="6" className="empty-state"><Ticket size={25}/><strong>No incidents found</strong><span>Create an incident or change your search filter.</span></td></tr>}
              </tbody>
            </table>
          </div>
          <div className="table-footer"><span>Showing {visible.length} of {incidents.length} incidents</span><span>Live data from Spring Boot API</span></div>
        </section>
        <footer className="page-footer">ResolveX <span>·</span> Incident workflow management <span>·</span> Built with React & Spring Boot</footer>
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false) }}>
        <form className="modal" onSubmit={submit}>
          <div className="modal-head"><div><div className="eyebrow">INCIDENT MANAGEMENT</div><h2>{editing ? 'Update incident' : 'Create an incident'}</h2></div><button type="button" className="icon-btn" onClick={() => setShowForm(false)}><X size={19}/></button></div>
          <label>Incident title<input required maxLength="120" value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="e.g. Office Wi-Fi is unavailable"/></label>
          <label>Description<textarea required rows="4" value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Describe what happened and who is affected..."/></label>
          <div className="form-row">
            <label>Category<select value={form.category} onChange={e => setForm({...form, category:e.target.value})}><option value="NETWORK">Network</option><option value="SOFTWARE">Software</option><option value="DATABASE">Database</option><option value="HARDWARE">Hardware</option><option value="OTHER">Other</option></select></label>
            <label>Severity<select value={form.severity} onChange={e => setForm({...form, severity:e.target.value})}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="CRITICAL">Critical</option></select></label>
          </div>
          <label>Reported by<input value={form.reporter} onChange={e => setForm({...form, reporter:e.target.value})} placeholder="Your name"/></label>
          <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>Cancel</button><button disabled={busy} className="primary-btn">{busy ? 'Saving...' : editing ? 'Save changes' : 'Create incident'}</button></div>
        </form>
      </div>}
    </div>
  )
}

function StatCard({ label, value, icon, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><div className="stat-label">{label}</div><div className="stat-value">{value}</div></div></div>
}

export default App
