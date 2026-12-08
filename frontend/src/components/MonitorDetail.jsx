import { useEffect, useState } from "react";
import api from "../api/client";

function MonitorDetail({ monitor, onBack }) {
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
      const [statsRes, historyRes] = await Promise.all([
        api.get(`/monitors/${monitor._id}/stats`),
        api.get(`/monitors/${monitor._id}/history?page=${targetPage}&limit=10`),
      ]);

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
    loadDetails(page);
  }, [monitor._id, page]);

  const chartData = [...history].reverse();
  const maxResponseTime = Math.max(
    ...chartData.map((item) => item.responseTime || 0),
    100
  );

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <button
            type="button"
            className="btn btn-sm"
            style={{ marginBottom: "10px" }}
            onClick={onBack}
          >
            &larr; Back to Monitors
          </button>
          <h1 className="page-title">{monitor.name}</h1>
          <p className="page-subtitle mono">{monitor.url}</p>
        </div>

        <button
          type="button"
          className="btn"
          onClick={() => loadDetails(page)}
        >
          Refresh
        </button>
      </div>

      {error && <div className="alert">{error}</div>}

      {/* Stats Cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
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
          <div className="stat-card">
            <div className="stat-label">Open Incidents</div>
            <div className="stat-value">{stats.openIncidents}</div>
          </div>
        </div>
      )}

      {/* Simple Response Time Chart */}
      {chartData.length > 0 && (
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h2 style={{ margin: 0, fontSize: "15px", color: "#fff" }}>
                Response Time (Recent Checks)
              </h2>
              <p className="page-subtitle">
                Solid bar = UP, dashed bar = DOWN (oldest to newest)
              </p>
            </div>
            <span className="mono" style={{ color: "#a3a3a3" }}>
              Peak: {maxResponseTime} ms
            </span>
          </div>

          <div className="chart-bars">
            {chartData.map((item) => {
              const heightPercent = Math.max(
                8,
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
                        item.isUp ? "badge badge-solid" : "badge badge-outline"
                      }
                    >
                      {item.isUp ? "UP" : "DOWN"}
                    </span>
                  </td>
                  <td className="mono">{item.statusCode ?? "-"}</td>
                  <td className="mono">{item.responseTime} ms</td>
                  <td className="mono" style={{ color: "#a3a3a3" }}>
                    {item.errorMessage || "-"}
                  </td>
                  <td className="mono" style={{ color: "#a3a3a3" }}>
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
