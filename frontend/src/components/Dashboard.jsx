import { useEffect, useState } from "react";
import api from "../api/client";

function getStatusBadgeClass(status) {
  if (status === "UP") return "badge badge-solid";
  if (status === "DOWN") return "badge badge-outline";
  return "badge badge-muted";
}

function Dashboard({ onSelectMonitor }) {
  const [monitors, setMonitors] = useState([]);
  const [summary, setSummary] = useState({
    totalMonitors: 0,
    activeMonitors: 0,
    upMonitors: 0,
    downMonitors: 0,
    openIncidents: 0,
  });

  // Form state (used for both Create and Edit)
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [interval, setInterval] = useState(5);
  const [timeout, setTimeoutVal] = useState(10000);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");
      const [monitorsRes, summaryRes] = await Promise.all([
        api.get("/monitors"),
        api.get("/monitors/summary"),
      ]);
      setMonitors(monitorsRes.data.monitors || []);
      setSummary(summaryRes.data.summary);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setUrl("");
    setInterval(5);
    setTimeoutVal(10000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        name,
        url,
        interval: Number(interval),
        timeout: Number(timeout),
      };

      if (editingId) {
        await api.patch(`/monitors/${editingId}`, payload);
      } else {
        await api.post("/monitors", payload);
      }

      resetForm();
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save monitor");
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (monitor) => {
    setEditingId(monitor._id);
    setName(monitor.name);
    setUrl(monitor.url);
    setInterval(monitor.interval);
    setTimeoutVal(monitor.timeout);
    setError("");
  };

  const handleToggle = async (id) => {
    try {
      setError("");
      await api.patch(`/monitors/${id}/toggle`);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to toggle monitor");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this monitor and all its history?")) return;

    try {
      setError("");
      await api.delete(`/monitors/${id}`);
      if (editingId === id) resetForm();
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete monitor");
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Monitors</h1>
          <p className="page-subtitle">
            Track website uptime, response time, and incidents.
          </p>
        </div>
        <button type="button" className="btn" onClick={loadDashboard}>
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Monitors</div>
          <div className="stat-value">{summary.totalMonitors}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active</div>
          <div className="stat-value">{summary.activeMonitors}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Up</div>
          <div className="stat-value">{summary.upMonitors}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Down</div>
          <div className="stat-value">{summary.downMonitors}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Open Incidents</div>
          <div className="stat-value">{summary.openIncidents}</div>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      {/* Create / Edit Monitor Form */}
      <div className="card" style={{ marginBottom: "24px" }}>
        <div className="page-header" style={{ marginBottom: "14px" }}>
          <h2 style={{ margin: 0, fontSize: "16px", color: "#fff" }}>
            {editingId ? "Edit Monitor" : "Add New Monitor"}
          </h2>
          {editingId && (
            <button type="button" className="btn btn-sm" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Name</label>
            <input
              className="input"
              type="text"
              placeholder="My API"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>URL</label>
            <input
              className="input"
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Interval</label>
            <select
              className="input"
              value={interval}
              onChange={(e) => setInterval(Number(e.target.value))}
            >
              <option value={1}>Every 1 min</option>
              <option value={5}>Every 5 min</option>
              <option value={10}>Every 10 min</option>
            </select>
          </div>

          <div className="field">
            <label>Timeout (ms)</label>
            <input
              className="input"
              type="number"
              min={1000}
              max={30000}
              step={1000}
              value={timeout}
              onChange={(e) => setTimeoutVal(Number(e.target.value))}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Update Monitor"
              : "Create Monitor"}
          </button>
        </form>
      </div>

      {/* Monitors Table */}
      <div className="table-wrap">
        {loading ? (
          <div className="empty-state">Loading monitors...</div>
        ) : monitors.length === 0 ? (
          <div className="empty-state">
            No monitors yet. Add your first URL above.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Interval</th>
                <th>State</th>
                <th>Last Checked</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {monitors.map((monitor) => (
                <tr key={monitor._id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "#fff" }}>
                      {monitor.name}
                    </div>
                    <div className="mono" style={{ color: "#a3a3a3" }}>
                      {monitor.url}
                    </div>
                  </td>
                  <td>
                    <span className={getStatusBadgeClass(monitor.status)}>
                      {monitor.status}
                    </span>
                  </td>
                  <td className="mono">{monitor.interval}m</td>
                  <td>
                    <span
                      className={
                        monitor.isActive ? "badge badge-solid" : "badge badge-muted"
                      }
                    >
                      {monitor.isActive ? "ACTIVE" : "PAUSED"}
                    </span>
                  </td>
                  <td className="mono" style={{ color: "#a3a3a3" }}>
                    {monitor.lastCheckedAt
                      ? new Date(monitor.lastCheckedAt).toLocaleString()
                      : "Never"}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => onSelectMonitor(monitor)}
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => handleStartEdit(monitor)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => handleToggle(monitor._id)}
                      >
                        {monitor.isActive ? "Pause" : "Resume"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => handleDelete(monitor._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
