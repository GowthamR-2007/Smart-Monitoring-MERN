
import { useEffect, useState, useCallback, useMemo } from "react";

import {
  Activity,
  Cpu,
  AlertTriangle,
  ClipboardCheck,
  Thermometer,
  Gauge,
  Zap,
} from "lucide-react";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import { Line } from "react-chartjs-2";

import API from "../services/api";
import socket from "../services/socket";
import "./Dashboard.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function Dashboard() {
  const [machines, setMachines] = useState([]);
  const [sensors, setSensors] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [inspections, setInspections] = useState([]);

  const [selectedMachine, setSelectedMachine] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Dashboard Data
  const fetchDashboardData = useCallback(async () => {
    try {
      setError("");

      const [
        machineRes,
        sensorRes,
        alertRes,
        inspectionRes,
      ] = await Promise.all([
        API.get("/api/machines"),
        API.get("/api/sensors"),
        API.get("/api/alerts"),
        API.get("/api/inspections"),
      ]);

      const getItems = (response, key) => {
        const result = response.data;

        if (Array.isArray(result)) return result;
        if (Array.isArray(result?.data)) return result.data;
        if (Array.isArray(result?.[key])) return result[key];

        return [];
      };

      setMachines(getItems(machineRes, "machines"));
      setSensors(getItems(sensorRes, "sensors"));
      setAlerts(getItems(alertRes, "alerts"));
      setInspections(getItems(inspectionRes, "inspections"));
    } catch (err) {
      console.error("Dashboard API Error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data. Check backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Socket.IO Real-Time Updates
  useEffect(() => {
    fetchDashboardData();

    const handleUpdate = () => {
      fetchDashboardData();
    };

    socket.on("sensor:updated", handleUpdate);
    socket.on("machine:updated", handleUpdate);
    socket.on("alert:new", handleUpdate);
    socket.on("alert:updated", handleUpdate);
    socket.on("inspection:new", handleUpdate);

    return () => {
      socket.off("sensor:updated", handleUpdate);
      socket.off("machine:updated", handleUpdate);
      socket.off("alert:new", handleUpdate);
      socket.off("alert:updated", handleUpdate);
      socket.off("inspection:new", handleUpdate);
    };
  }, [fetchDashboardData]);

  // Get Machine ID From Sensor Reading
  const getMachineId = (reading) => {
    if (!reading?.machine) return "";

    if (typeof reading.machine === "object") {
      return reading.machine._id || "";
    }

    return reading.machine;
  };

  // Filter Sensor Readings By Machine
  const filteredSensors = useMemo(() => {
    if (selectedMachine === "all") {
      return sensors;
    }

    return sensors.filter(
      (reading) => getMachineId(reading) === selectedMachine
    );
  }, [sensors, selectedMachine]);

  // Latest Sensor and Machine
  const latestSensor = filteredSensors[0];

  const latestMachine =
    selectedMachine === "all"
      ? machines[0]
      : machines.find((machine) => machine._id === selectedMachine);

  // Active Alerts
  const activeAlerts = alerts.filter(
    (alert) => alert.status === "Active"
  );

  // Temperature Status
  const getSensorStatus = (value) => {
    if (value === undefined || value === null) return "No Data";
    if (value > 85) return "Critical";
    if (value >= 70) return "Warning";
    return "Normal";
  };

  // Status CSS
  const getStatusClass = (status) => {
    if (status === "Critical") return "critical-status";
    if (status === "Warning") return "warning-status";
    return "normal-status";
  };

  // Prepare Chart Readings
  const chartReadings = useMemo(() => {
    return [...filteredSensors]
      .filter(
        (reading) =>
          reading.temperature != null &&
          reading.pressure != null &&
          reading.vibration != null
      )
      .sort(
        (a, b) =>
          new Date(a.recordedAt) - new Date(b.recordedAt)
      )
      .slice(-20);
  }, [filteredSensors]);

  // Chart Labels
  const chartLabels = useMemo(() => {
    return chartReadings.map((reading) => {
      const date = new Date(reading.recordedAt);

      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    });
  }, [chartReadings]);

  // Chart Data
  const createChartData = (label, field) => ({
    labels: chartLabels,
    datasets: [
      {
        label,
        data: chartReadings.map((reading) =>
          Number(reading[field])
        ),
        tension: 0.35,
        fill: false,
        pointRadius: 4,
        pointHoverRadius: 7,
        borderWidth: 2,
      },
    ],
  });

  // Chart Options
  const chartOptions = (title, unit) => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: "index",
    },
    plugins: {
      legend: {
        display: true,
        position: "top",
      },
      title: {
        display: true,
        text: title,
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${context.parsed.y} ${unit}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: unit,
        },
      },
      x: {
        title: {
          display: true,
          text: "Recorded Time",
        },
      },
    },
  });

  // Dashboard Statistics
  const stats = [
    {
      title: "Total Machines",
      value: machines.length,
      icon: Cpu,
      color: "blue",
    },
    {
      title: "Active Sensors",
      value: sensors.length,
      icon: Activity,
      color: "green",
    },
    {
      title: "Active Alerts",
      value: activeAlerts.length,
      icon: AlertTriangle,
      color: "red",
    },
    {
      title: "Inspections",
      value: inspections.length,
      icon: ClipboardCheck,
      color: "purple",
    },
  ];

  if (loading) {
    return (
      <div className="dashboard">
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="dashboard">

      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Monitor your machines and factory operations.</p>
        </div>

        <span className="system-status">
          ● System Online
        </span>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* Dashboard Statistics */}
      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={24} />
              </div>

              <div>
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* Machine Information */}
      <div className="dashboard-grid">

        <div className="panel sensor-panel">
          <h2>Latest Sensor Readings</h2>

          {latestSensor ? (
            <>
              <div className="sensor-reading">
                <Thermometer size={22} />

                <div>
                  <p>Temperature</p>
                  <h3>{latestSensor.temperature ?? "N/A"}°C</h3>
                </div>

                <span
                  className={getStatusClass(
                    getSensorStatus(latestSensor.temperature)
                  )}
                >
                  {getSensorStatus(latestSensor.temperature)}
                </span>
              </div>

              <div className="sensor-reading">
                <Gauge size={22} />

                <div>
                  <p>Pressure</p>
                  <h3>{latestSensor.pressure ?? "N/A"}</h3>
                </div>

                <span className="normal-status">Recorded</span>
              </div>

              <div className="sensor-reading">
                <Zap size={22} />

                <div>
                  <p>Vibration</p>
                  <h3>{latestSensor.vibration ?? "N/A"}</h3>
                </div>

                <span className="normal-status">Recorded</span>
              </div>
            </>
          ) : (
            <p>No sensor readings available for this machine.</p>
          )}
        </div>

        <div className="panel machine-panel">
          <h2>Machine Information</h2>

          {latestMachine ? (
            <div className="machine-info">
              <h3>{latestMachine.name}</h3>

              <p>Machine ID: {latestMachine.machineId}</p>
              <p>Location: {latestMachine.location}</p>

              <span className={getStatusClass(latestMachine.status)}>
                {latestMachine.status}
              </span>
            </div>
          ) : (
            <p>No machine selected or available.</p>
          )}
        </div>
      </div>

      {/* Sensor Analytics */}
      <div className="panel analytics-panel">

        <div className="analytics-header">
          <div>
            <h2>Sensor Analytics</h2>
            <p>View sensor readings machine-wise.</p>
          </div>

          <div className="machine-filter">
            <label htmlFor="machineFilter">
              Select Machine
            </label>

            <select
              id="machineFilter"
              value={selectedMachine}
              onChange={(e) => setSelectedMachine(e.target.value)}
            >
              <option value="all">All Machines</option>

              {machines.map((machine) => (
                <option key={machine._id} value={machine._id}>
                  {machine.name} ({machine.machineId})
                </option>
              ))}
            </select>
          </div>
        </div>

        <p>Latest 20 sensor readings over time.</p>

        {chartReadings.length > 0 ? (
          <div className="analytics-grid">

            <div className="chart-card">
              <h3>Temperature Trend</h3>

              <div className="chart-container">
                <Line
                  data={createChartData("Temperature", "temperature")}
                  options={chartOptions("Temperature History", "°C")}
                />
              </div>
            </div>

            <div className="chart-card">
              <h3>Pressure Trend</h3>

              <div className="chart-container">
                <Line
                  data={createChartData("Pressure", "pressure")}
                  options={chartOptions("Pressure History", "Pressure")}
                />
              </div>
            </div>

            <div className="chart-card">
              <h3>Vibration Trend</h3>

              <div className="chart-container">
                <Line
                  data={createChartData("Vibration", "vibration")}
                  options={chartOptions("Vibration History", "Vibration")}
                />
              </div>
            </div>

          </div>
        ) : (
          <p>No sensor data available for the selected machine.</p>
        )}
      </div>

      {/* Recent Active Alerts */}
      <div className="panel alert-panel">
        <h2>Recent Active Alerts</h2>

        {activeAlerts.length > 0 ? (
          activeAlerts.slice(0, 5).map((alert) => (
            <div className="alert-item" key={alert._id}>
              <AlertTriangle size={22} />

              <div>
                <h3>{alert.alertType}</h3>
                <p>{alert.message}</p>
              </div>

              <span className={getStatusClass(alert.severity)}>
                {alert.severity}
              </span>
            </div>
          ))
        ) : (
          <p>No active alerts. All clear!</p>
        )}
      </div>

    </div>
  );
}

export default Dashboard;
