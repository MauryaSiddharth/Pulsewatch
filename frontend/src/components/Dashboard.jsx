import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";

function getStatusBadgeClass(status) {
  if (status === "UP") return "badge badge-up";
  if (status === "DOWN") return "badge badge-down";
  return "badge badge-muted";
}

function Dashboard({ user }) {
  const navigate = useNavigate();
  const [monitors, setMonitors] = useState([]);
  const [summary, setSummary] = useState({
    totalMonitors: 0,
    activeMonitors: 0,
    upMonitors: 0,
    downMonitors: 0,
    openIncidents: 0,
  });

  // Search filter
  const [search, setSearch] = useState("");

  // Form state (used for both Create and Edit)
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [interval, setInterval] = useState(5);
  const [timeout, setTimeoutVal] = useState(10000);
  const [emailAlerts, setEmailAlerts] = useState(true);

  // Email notification status
  const [emailStatus, setEmailStatus] = useState(null);
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailNotice, setEmailNotice] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");
      const [monitorsRes, summaryRes, emailRes] = await Promise.all([
        api.get("/monitors"),
        api.get("/monitors/summary"),
        api.get("/auth/email-status").catch(() => null),
      ]);
      setMonitors(monitorsRes.data.monitors || []);
      setSummary(summaryRes.data.summary);
      if (emailRes?.data?.emailStatus) {
        setEmailStatus(emailRes.data.emailStatus);
      }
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
    setEmailAlerts(true);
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
        emailAlerts: Boolean(emailAlerts),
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
    setEmailAlerts(monitor.emailAlerts !== false);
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

  const handleTestEmail = async () => {
    setTestingEmail(true);
    setEmailNotice(null);
    try {
      const res = await api.post("/auth/test-email");
      setEmailNotice({
        type: "success",
        text: res.data.message || `Test email sent to ${user?.email}`,
      });
    } catch (err) {
      setEmailNotice({
        type: "error",
        text:
          err.response?.data?.message ||
          "Could not send test email. Check SMTP settings in backend/.env.",
      });
    } finally {
      setTestingEmail(false);
    }
  };

  const filteredMonitors = monitors.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) || m.url.toLowerCase().includes(q)
    );
  });

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Monitors</h1>
          <p className="page-subtitle">
            Track website uptime, response latency, and automated incident alerts.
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
        <div className="stat-card stat-card-up">
          <div className="stat-label">Up</div>
          <div className="stat-value">{summary.upMonitors}</div>
        </div>
        <div className="stat-card stat-card-down">
          <div className="stat-label">Down</div>
          <div className="stat-value">{summary.downMonitors}</div>
        </div>
        <div className="stat-card stat-card-warn">
          <div className="stat-label">Open Incidents</div>
          <div className="stat-value">{summary.openIncidents}</div>
        </div>
      </div>

      {/* Email Notification Status Bar
      <div className="card email-banner">
        <div className="email-banner-info">
          <div className="email-banner-title">
            <span
              className={`status-dot ${
                emailStatus?.configured ? "status-dot-up" : "status-dot-warn"
              }`}
            />
            <span>
              Email Notifications:{" "}
              {emailStatus?.configured ? "SMTP Ready" : "SMTP Not Configured"}
            </span>
          </div>
          <p className="page-subtitle" style={{ margin: "4px 0 0" }}>
            Warning (1st failure), DOWN (2nd failure), and RECOVERED alerts are
            sent to{" "}
            <span className="mono" style={{ color: "var(--white)" }}>
              {emailStatus?.recipient || user?.email}
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          onClick={handleTestEmail}
          disabled={testingEmail}
        >
          {testingEmail ? "Sending..." : "Send Test Email"}
        </button>
      </div>

      {emailNotice && (
        <div
          className={`alert ${
            emailNotice.type === "success" ? "alert-success" : "alert-error"
          }`}
        >
          {emailNotice.text}
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>} */}

      {/* Create / Edit Monitor Form */}
      <div className="card" style={{ marginBottom: "24px" }}>
        <div className="page-header" style={{ marginBottom: "16px" }}>
          <h2 className="card-title">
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
            <label htmlFor="monitor-name">Name</label>
            <input
              id="monitor-name"
              className="input"
              type="text"
              placeholder="My API"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="monitor-url">URL</label>
            <input
              id="monitor-url"
              className="input"
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="monitor-interval">Interval</label>
            <select
              id="monitor-interval"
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
            <label htmlFor="monitor-timeout">Timeout (ms)</label>
            <input
              id="monitor-timeout"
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

          <div className="field">
            <label htmlFor="monitor-alerts">Email Alerts</label>
            <label className="checkbox-pill" htmlFor="monitor-alerts">
              <input
                id="monitor-alerts"
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
              />
              <span>{emailAlerts ? "Enabled" : "Muted"}</span>
            </label>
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

      {/* Table Toolbar */}
      <div className="table-toolbar">
        <input
          className="input search-input"
          type="search"
          placeholder="Filter monitors by name or URL..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="mono" style={{ color: "var(--muted)" }}>
          Showing {filteredMonitors.length} of {monitors.length}
        </span>
      </div>

      {/* Monitors Table */}
      <div className="table-wrap">
        {loading ? (
          <div className="empty-state">Loading monitors...</div>
        ) : filteredMonitors.length === 0 ? (
          <div className="empty-state">
            {monitors.length === 0
              ? "No monitors yet. Add your first URL above."
              : "No monitors match your search."}
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Monitor</th>
                <th>Status</th>
                <th>Interval</th>
                <th>Alerts</th>
                <th>State</th>
                <th>Last Checked</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMonitors.map((monitor) => (
                <tr key={monitor._id}>
                  <td>
                    <Link
                      to={`/monitors/${monitor._id}`}
                      className="monitor-link"
                    >
                      {monitor.name}
                    </Link>
                    <div className="mono muted-text">{monitor.url}</div>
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
                        monitor.emailAlerts !== false
                          ? "badge badge-up"
                          : "badge badge-muted"
                      }
                    >
                      {monitor.emailAlerts !== false ? "ON" : "OFF"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={
                        monitor.isActive
                          ? "badge badge-info"
                          : "badge badge-muted"
                      }
                    >
                      {monitor.isActive ? "ACTIVE" : "PAUSED"}
                    </span>
                  </td>
                  <td className="mono muted-text">
                    {monitor.lastCheckedAt
                      ? new Date(monitor.lastCheckedAt).toLocaleString()
                      : "Never"}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => navigate(`/monitors/${monitor._id}`)}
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
                        className="btn btn-sm btn-danger"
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
