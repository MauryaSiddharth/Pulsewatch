import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/client";

function MonitorDetail() {
  const { id } = useParams();
  const [monitor, setMonitor] = useState(null);
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDetails = async (targetPage = page) => {
    try {
      setError("");
      setLoading(true);
      const [monitorRes, statsRes, historyRes] = await Promise.all([
        api.get(`/monitors/${id}`),
        api.get(`/monitors/${id}/stats`),
        api.get(`/monitors/${id}/history?page=${targetPage}&limit=10`),
      ]);

      setMonitor(monitorRes.data.monitor);
      setStats(statsRes.data.stats);
      setHistory(historyRes.data.data || []);
      setTotalPages(historyRes.data.pagination?.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load monitor details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [id]);

  useEffect(() => {
    loadDetails(page);
  }, [id, page]);

  const chartData = [...history].reverse();
  const maxResponseTime = Math.max(
    ...chartData.map((item) => item.responseTime || 0),
    100
  );

  const statusBadgeClass =
    monitor?.status === "UP"
      ? "badge badge-up"
      : monitor?.status === "DOWN"
      ? "badge badge-down"
      : "badge badge-muted";

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <Link
            to="/dashboard"
            className="btn btn-sm"
            style={{ marginBottom: "12px" }}
          >
            &larr; Back to Monitors
          </Link>
          <div className="detail-title-row">
            <h1 className="page-title">{monitor?.name || "Monitor Details"}</h1>
            {monitor && (
              <span className={statusBadgeClass}>{monitor.status}</span>
            )}
          </div>
          {monitor && (
            <div className="detail-meta">
              <span className="mono muted-text">{monitor.url}</span>
              <span className="meta-pill">Every {monitor.interval}m</span>
              <span className="meta-pill">Timeout {monitor.timeout} ms</span>
              <span className="meta-pill">
                Email Alerts {monitor.emailAlerts !== false ? "ON" : "OFF"}
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn"
          onClick={() => loadDetails(page)}
        >
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Stats Cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card stat-card-up">
            <div className="stat-label">Uptime</div>
            <div className="stat-value">{stats.uptimePercentage}%</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Response</div>
            <div className="stat-value">{stats.avgResponseTime} ms</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Checks</div>
            <div className="stat-value">{stats.totalChecks}</div>
          </div>
          <div className="stat-card stat-card-warn">
            <div className="stat-label">Open Incidents</div>
            <div className="stat-value">{stats.openIncidents}</div>
          </div>
        </div>
      )}

      {/* Response Time Chart */}
      {chartData.length > 0 && (
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h2 className="card-title">Response Time (Recent Checks)</h2>
              <p className="page-subtitle">
                Green bar = UP, red dashed bar = DOWN (oldest to newest)
              </p>
            </div>
            <span className="mono muted-text">Peak: {maxResponseTime} ms</span>
          </div>

          <div className="chart-bars">
            {chartData.map((item) => {
              const heightPercent = Math.max(
                10,
                Math.round((item.responseTime / maxResponseTime) * 100)
              );

              return (
                <div
                  key={item._id}
                  className="chart-bar-wrap"
                  title={`${item.isUp ? "UP" : "DOWN"} • ${
                    item.responseTime
                  } ms • ${new Date(item.checkedAt).toLocaleTimeString()}`}
                >
                  <div
                    className={`chart-bar ${
                      item.isUp ? "chart-bar-up" : "chart-bar-down"
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                  <span className="chart-label">{item.responseTime}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Check History Table */}
      <div className="table-wrap">
        {loading ? (
          <div className="empty-state">Loading check history...</div>
        ) : history.length === 0 ? (
          <div className="empty-state">
            No checks recorded yet. Make sure the scheduler and worker are running.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>HTTP Code</th>
                <th>Response Time</th>
                <th>Error</th>
                <th>Checked At</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item._id}>
                  <td>
                    <span
                      className={
                        item.isUp ? "badge badge-up" : "badge badge-down"
                      }
                    >
                      {item.isUp ? "UP" : "DOWN"}
                    </span>
                  </td>
                  <td className="mono">{item.statusCode ?? "-"}</td>
                  <td className="mono">{item.responseTime} ms</td>
                  <td className="mono muted-text">{item.errorMessage || "-"}</td>
                  <td className="mono muted-text">
                    {new Date(item.checkedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            className="btn btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default MonitorDetail;
