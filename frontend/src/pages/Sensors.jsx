
import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import socket from "../services/socket";

import {
  Activity,
  Thermometer,
  Gauge,
  Zap,
  RefreshCw,
  Plus,
  X,
} from "lucide-react";

function Sensors() {
  const [readings, setReadings] = useState([]);
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    machine: "",
    temperature: "",
    pressure: "",
    vibration: "",
  });

  // Fetch Sensor Readings
  const fetchReadings = useCallback(async () => {
    try {
      setError("");

      const response = await API.get("/api/sensors");

      setReadings(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load sensor readings"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Machines
  const fetchMachines = async () => {
    try {
      const response = await API.get("/api/machines");
      setMachines(response.data);
    } catch (err) {
      console.error("Machine loading error:", err);
      setError("Failed to load machines.");
    }
  };

  // Initial Fetch + Socket.IO Real-Time Listener
  useEffect(() => {
    fetchReadings();
    fetchMachines();

    const handleSensorUpdate = (data) => {
      if (data?.reading) {
        setReadings((previousReadings) => {
          const updatedReadings = [
            data.reading,
            ...previousReadings.filter(
              (reading) => reading._id !== data.reading._id
            ),
          ];

          return updatedReadings.slice(0, 100);
        });

        setLoading(false);
      } else {
        fetchReadings();
      }
    };

    socket.on("sensor:updated", handleSensorUpdate);

    return () => {
      socket.off("sensor:updated", handleSensorUpdate);
    };
  }, [fetchReadings]);

  // Form Input Change
  const handleChange = (e) => {
    setFormData((previousData) => ({
      ...previousData,
      [e.target.name]: e.target.value,
    }));
  };

  // Add Sensor Reading
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await API.post("/api/sensors", {
        machine: formData.machine,
        temperature: Number(formData.temperature),
        pressure: Number(formData.pressure),
        vibration: Number(formData.vibration),
      });

      setSuccess("Sensor reading added successfully!");

      setFormData({
        machine: "",
        temperature: "",
        pressure: "",
        vibration: "",
      });

      setShowForm(false);

      // Fallback refresh; Socket.IO also updates connected clients.
      await fetchReadings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to add sensor reading."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Sensor Monitoring</h1>
          <p>Monitor real-time machine sensor readings.</p>
        </div>

        <button
          className="secondary-btn"
          onClick={fetchReadings}
          disabled={loading}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <button
          className="primary-btn"
          onClick={() => {
            setShowForm(!showForm);
            setError("");
            setSuccess("");
          }}
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? "Close Form" : "Add Sensor Reading"}
        </button>
      </div>

      {success && <p className="success-message">{success}</p>}
      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <div className="panel" style={{ marginBottom: "25px" }}>
          <h2>Add New Sensor Reading</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Select Machine</label>
              <select
                name="machine"
                value={formData.machine}
                onChange={handleChange}
                required
              >
                <option value="">Choose Machine</option>

                {machines.map((machine) => (
                  <option key={machine._id} value={machine._id}>
                    {machine.machineId} - {machine.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Temperature (°C)</label>
              <input
                type="number"
                name="temperature"
                placeholder="Enter temperature"
                value={formData.temperature}
                onChange={handleChange}
                min="0"
                step="any"
                required
              />
            </div>

            <div className="form-group">
              <label>Pressure</label>
              <input
                type="number"
                name="pressure"
                placeholder="Enter pressure"
                value={formData.pressure}
                onChange={handleChange}
                min="0"
                step="any"
                required
              />
            </div>

            <div className="form-group">
              <label>Vibration</label>
              <input
                type="number"
                name="vibration"
                placeholder="Enter vibration"
                value={formData.vibration}
                onChange={handleChange}
                min="0"
                step="any"
                required
              />
            </div>

            <button
              type="submit"
              className="primary-btn"
              disabled={submitting || machines.length === 0}
            >
              {submitting ? "Saving..." : "Save Sensor Reading"}
            </button>

            {machines.length === 0 && (
              <p>No machines available. Add a machine first.</p>
            )}
          </form>
        </div>
      )}

      {loading ? (
        <p>Loading sensor readings...</p>
      ) : readings.length === 0 ? (
        <div className="empty-state">No sensor readings found.</div>
      ) : (
        <div className="sensor-cards-grid">
          {readings.map((reading) => (
            <div className="sensor-card" key={reading._id}>
              <div className="sensor-card-header">
                <Activity size={22} />
                <span>
                  {reading.machine?.machineId || "Unknown Machine"}
                </span>
              </div>

              <div className="sensor-value">
                <Thermometer size={22} />
                <div>
                  <p>Temperature</p>
                  <h2>{reading.temperature}°C</h2>
                </div>
              </div>

              <div className="sensor-value">
                <Gauge size={22} />
                <div>
                  <p>Pressure</p>
                  <h2>{reading.pressure}</h2>
                </div>
              </div>

              <div className="sensor-value">
                <Zap size={22} />
                <div>
                  <p>Vibration</p>
                  <h2>{reading.vibration}</h2>
                </div>
              </div>

              <p className="reading-time">
                Recorded: {new Date(reading.recordedAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Sensors;
