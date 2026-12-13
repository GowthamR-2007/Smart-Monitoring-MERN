
import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import socket from "../services/socket";
import { ClipboardCheck, RefreshCw } from "lucide-react";

function Inspections() {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Inspections
  const fetchInspections = useCallback(async () => {
    try {
      setError("");

      const response = await API.get("/api/inspections");
      setInspections(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load inspections"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Fetch + Socket.IO Real-Time Updates
  useEffect(() => {
    fetchInspections();

    const handleNewInspection = (newInspection) => {
      if (!newInspection?._id) {
        fetchInspections();
        return;
      }

      setInspections((previousInspections) => {
        const alreadyExists = previousInspections.some(
          (inspection) => inspection._id === newInspection._id
        );

        if (alreadyExists) {
          return previousInspections;
        }

        return [newInspection, ...previousInspections];
      });
    };

    socket.on("inspection:new", handleNewInspection);

    return () => {
      socket.off("inspection:new", handleNewInspection);
    };
  }, [fetchInspections]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Inspections</h1>
          <p>View machine inspection records.</p>
        </div>

        <button
          className="secondary-btn"
          onClick={fetchInspections}
          disabled={loading}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <p>Loading inspections...</p>
      ) : inspections.length === 0 ? (
        <div className="empty-state">No inspections found.</div>
      ) : (
        <div className="inspections-list">
          {inspections.map((inspection) => (
            <div className="inspection-card" key={inspection._id}>
              <div className="inspection-icon">
                <ClipboardCheck size={25} />
              </div>

              <div className="inspection-details">
                <h3>
                  {inspection.machine?.name || "Unknown Machine"}
                </h3>

                <p>
                  Machine ID:{" "}
                  {inspection.machine?.machineId || "Unknown"}
                </p>

                <p>
                  Inspector:{" "}
                  {inspection.inspector?.name || "Unknown"}
                </p>

                <p>
                  Date:{" "}
                  {inspection.inspectedAt
                    ? new Date(inspection.inspectedAt).toLocaleString()
                    : "Not available"}
                </p>

                <div className="checklist-results">
                  {inspection.checklistResults?.map((item, index) => (
                    <p key={item._id || index}>
                      {item.item} – {item.status}
                    </p>
                  ))}
                </div>
              </div>

              <span
                className={`inspection-result ${
                  inspection.result?.toLowerCase() || ""
                }`}
              >
                {inspection.result}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Inspections;
