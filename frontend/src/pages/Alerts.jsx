
import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import socket from "../services/socket";

import {
  AlertTriangle,
  RefreshCw,
  CheckCircle,
} from "lucide-react";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resolvingId, setResolvingId] = useState(null);

  // Fetch Alerts
  const fetchAlerts = useCallback(async () => {
    try {
      setError("");

      const response = await API.get("/api/alerts");
      setAlerts(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load alerts"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Update Alert in State
  const updateAlert = (updatedAlert) => {
    if (!updatedAlert?._id) return;

    setAlerts((previousAlerts) =>
      previousAlerts.map((alert) =>
        alert._id === updatedAlert._id
          ? { ...alert, ...updatedAlert }
          : alert
      )
    );
  };

  // Initial Fetch + Socket.IO Listeners
  useEffect(() => {
    fetchAlerts();

    // New Alert Event
    const handleNewAlert = (newAlert) => {
      if (newAlert?._id) {
        setAlerts((previousAlerts) => {
          const alreadyExists = previousAlerts.some(
            (alert) => alert._id === newAlert._id
          );

          if (alreadyExists) return previousAlerts;

          return [newAlert, ...previousAlerts];
        });
      } else {
        fetchAlerts();
      }
    };

    // Updated Alert Event
    const handleUpdatedAlert = (updatedAlert) => {
      if (updatedAlert?._id) {
        updateAlert(updatedAlert);
      } else {
        fetchAlerts();
      }
    };

    socket.on("alert:new", handleNewAlert);
    socket.on("alert:updated", handleUpdatedAlert);

    return () => {
      socket.off("alert:new", handleNewAlert);
      socket.off("alert:updated", handleUpdatedAlert);
    };
  }, [fetchAlerts]);

  // Resolve Alert
  const resolveAlert = async (id) => {
    try {
      setResolvingId(id);
      setError("");

      const response = await API.put(
        `/api/alerts/${id}/resolve`
      );

      // Update Current Tab
      if (response.data?.alert) {
        updateAlert(response.data.alert);
      } else {
        await fetchAlerts();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to resolve alert"
      );
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Alerts Management</h1>
          <p>Monitor and manage machine alerts.</p>
        </div>

        <button
          className="secondary-btn"
          onClick={fetchAlerts}
          disabled={loading}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <p>Loading alerts...</p>
      ) : alerts.length === 0 ? (
        <div className="empty-state">No alerts found.</div>
      ) : (
        <div className="alerts-list">
          {alerts.map((alert) => (
            <div className="alert-card" key={alert._id}>
              <div className="alert-icon">
                <AlertTriangle size={24} />
              </div>

              <div className="alert-details">
                <h3>{alert.alertType} Alert</h3>

                <p>{alert.message}</p>

                <small>
                  Machine: {alert.machine?.machineId || "Unknown"}
                </small>

                <small>
                  Date:{" "}
                  {alert.createdAt
                    ? new Date(alert.createdAt).toLocaleString()
                    : "Not available"}
                </small>
              </div>

              <div className="alert-actions">
                <span
                  className={`severity-badge ${
                    alert.severity?.toLowerCase() || "warning"
                  }`}
                >
                  {alert.severity}
                </span>

                <span className="alert-status">
                  {alert.status}
                </span>

                {alert.status === "Active" && (
                  <button
                    className="resolve-btn"
                    onClick={() => resolveAlert(alert._id)}
                    disabled={resolvingId === alert._id}
                  >
                    <CheckCircle size={16} />

                    {resolvingId === alert._id
                      ? "Resolving..."
                      : "Resolve"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Alerts;
