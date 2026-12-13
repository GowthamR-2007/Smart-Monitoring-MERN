
const Alert = require("../models/Alert");

// Get All Alerts
const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find()
      .populate("machine", "machineId name location")
      .sort({ createdAt: -1 });

    res.status(200).json(alerts);
  } catch (error) {
    console.error("Get Alerts Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Create Alert
const createAlert = async (req, res) => {
  try {
    const { machine, alertType, severity, message } = req.body;

    if (!machine || !alertType || !severity || !message) {
      return res.status(400).json({
        message: "All alert fields are required",
      });
    }

    const alert = await Alert.create({
      machine,
      alertType,
      severity,
      message,
      status: "Active",
    });

    const populatedAlert = await Alert.findById(alert._id)
      .populate("machine", "machineId name location");

    // Socket.IO Event
    const io = req.app.get("io");

    if (io) {
      io.emit("alert:new", populatedAlert);
    }

    res.status(201).json({
      message: "Alert created successfully",
      alert: populatedAlert,
    });
  } catch (error) {
    console.error("Create Alert Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Resolve Alert
const resolveAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({
        message: "Alert not found",
      });
    }

    if (alert.status === "Resolved") {
      return res.status(200).json({
        message: "Alert is already resolved",
        alert,
      });
    }

    // Update Alert Status
    alert.status = "Resolved";
    await alert.save();

    const populatedAlert = await Alert.findById(alert._id)
      .populate("machine", "machineId name location");

    // Socket.IO Real-Time Event
    const io = req.app.get("io");

    if (io) {
      io.emit("alert:updated", populatedAlert);
    }

    res.status(200).json({
      message: "Alert resolved successfully",
      alert: populatedAlert,
    });
  } catch (error) {
    console.error("Resolve Alert Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getAlerts,
  createAlert,
  resolveAlert,
};
