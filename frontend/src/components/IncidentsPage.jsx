import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client";

const VALID_FILTERS = ["ALL", "OPEN", "RESOLVED"];

function IncidentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = VALID_FILTERS.includes(searchParams.get("status"))
    ? searchParams.get("status")
    : "ALL";

  const [incidents, setIncidents] = useState([]);
  const [statusFilter, setStatusFilter] = useState(initialFilter);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadIncidents = async (targetPage = page, filter = statusFilter) => {
    try {
      setError("");
      setLoading(true);
      const query =
        filter === "ALL"
          ? `?page=${targetPage}&limit=10`
          : `?status=${filter}&page=${targetPage}&limit=10`;

      const res = await api.get(`/incidents${query}`);
      setIncidents(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load incidents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncidents(page, statusFilter);
  }, [page, statusFilter]);

  const handleResolve = async (id) => {
    try {
      setError("");
      await api.patch(`/incidents/${id}/resolve`);
      await loadIncidents(page, statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resolve incident");
    }
  };

  const handleFilterChange = (nextFilter) => {
    setStatusFilter(nextFilter);
    setPage(1);
    if (nextFilter === "ALL") {
      setSearchParams({});
    } else {
      setSearchParams({ status: nextFilter });
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Incidents</h1>
          <p className="page-subtitle">
            Downtime alerts opened after 2 consecutive failed checks.
          </p>
        </div>

        <div className="row-actions">
          {VALID_FILTERS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`btn btn-sm ${
                statusFilter === tab ? "btn-active" : ""
              }`}
              onClick={() => handleFilterChange(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        {loading ? (
          <div className="empty-state">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="empty-state">No incidents found.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Monitor</th>
                <th>Status</th>
                <th>Reason</th>
                <th>Started At</th>
                <th>Resolved At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((incident) => (
                <tr key={incident._id}>
                  <td>
                    {incident.monitorId?._id ? (
                      <Link
                        to={`/monitors/${incident.monitorId._id}`}
                        className="monitor-link"
                      >
                        {incident.monitorId.name}
                      </Link>
                    ) : (
                      <div style={{ fontWeight: 600, color: "var(--white)" }}>
                        Deleted Monitor
                      </div>
                    )}
                    <div className="mono muted-text">
                      {incident.monitorId?.url || "-"}
                    </div>
                  </td>
                  <td>
                    <span
                      className={
                        incident.status === "OPEN"
                          ? "badge badge-down"
                          : "badge badge-up"
                      }
                    >
                      {incident.status}
                    </span>
                  </td>
                  <td className="mono">{incident.reason}</td>
                  <td className="mono muted-text">
                    {new Date(incident.startedAt).toLocaleString()}
                  </td>
                  <td className="mono muted-text">
                    {incident.resolvedAt
                      ? new Date(incident.resolvedAt).toLocaleString()
                      : "-"}
                  </td>
                  <td>
                    {incident.status === "OPEN" ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => handleResolve(incident._id)}
                      >
                        Resolve
                      </button>
                    ) : (
                      <span className="muted-text" style={{ fontSize: "13px" }}>
                        Resolved
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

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

export default IncidentsPage;
