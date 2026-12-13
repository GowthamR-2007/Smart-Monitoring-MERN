
import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import socket from "../services/socket";
import { Cpu, Plus, RefreshCw } from "lucide-react";

function Machines() {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    machineId: "",
    name: "",
    location: "",
    status: "Normal",
  });

  // Fetch Machines
  const fetchMachines = useCallback(async () => {
    try {
      setError("");

      const response = await API.get("/api/machines");
      setMachines(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load machines"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Fetch + Real-Time Updates
  useEffect(() => {
    fetchMachines();

    const handleMachineUpdate = (data) => {
      if (data?.machine?._id) {
        setMachines((previousMachines) =>
          previousMachines.map((machine) =>
            machine._id === data.machine._id
              ? { ...machine, ...data.machine }
              : machine
          )
        );
      } else {
        fetchMachines();
      }
    };

    const handleSensorUpdate = () => {
      // Fetch latest machine status after sensor update
      fetchMachines();
    };

    socket.on("machine:updated", handleMachineUpdate);
    socket.on("sensor:updated", handleSensorUpdate);

    return () => {
      socket.off("machine:updated", handleMachineUpdate);
      socket.off("sensor:updated", handleSensorUpdate);
    };
  }, [fetchMachines]);

  // Form Input
  const handleChange = (e) => {
    setFormData((previousData) => ({
      ...previousData,
      [e.target.name]: e.target.value,
    }));
  };

  // Add Machine
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      await API.post("/api/machines", formData);

      setFormData({
        machineId: "",
        name: "",
        location: "",
        status: "Normal",
      });

      setShowForm(false);
      await fetchMachines();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create machine"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Machines</h1>
          <p>Manage and monitor all factory machines.</p>
        </div>

        <div className="page-actions">
          <button
            className="secondary-btn"
            onClick={fetchMachines}
            disabled={loading}
          >
            <RefreshCw size={17} /> Refresh
          </button>

          <button
            className="primary-btn"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={17} /> Add Machine
          </button>
        </div>
      </div>

      {showForm && (
        <form className="machine-form" onSubmit={handleSubmit}>
          <h2>Add New Machine</h2>

          <input
            name="machineId"
            placeholder="Machine ID"
            value={formData.machineId}
            onChange={handleChange}
            required
          />

          <input
            name="name"
            placeholder="Machine Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            name="location"
            placeholder="Machine Location"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Normal">Normal</option>
            <option value="Warning">Warning</option>
            <option value="Critical">Critical</option>
            <option value="Offline">Offline</option>
          </select>

          <button
            type="submit"
            className="primary-btn"
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Save Machine"}
          </button>
        </form>
      )}

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <p>Loading machines...</p>
      ) : machines.length === 0 ? (
        <div className="empty-state">No machines found.</div>
      ) : (
        <div className="machines-grid">
          {machines.map((machine) => (
            <div className="machine-card" key={machine._id}>
              <div className="machine-card-header">
                <div className="machine-icon">
                  <Cpu size={25} />
                </div>

                <span
                  className={`status-badge ${
                    machine.status?.toLowerCase() || "normal"
                  }`}
                >
                  {machine.status}
                </span>
              </div>

              <h3>{machine.name}</h3>
              <p>Machine ID: {machine.machineId}</p>
              <p>Location: {machine.location}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Machines;
