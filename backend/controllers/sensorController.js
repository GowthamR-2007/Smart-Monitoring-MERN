
const SensorReading = require("../models/SensorReading");
const Machine = require("../models/Machine");
const Alert = require("../models/Alert");

// Get Sensor Readings
const getSensorReadings = async (req, res) => {
  try {
    const readings = await SensorReading.find()
      .populate("machine", "machineId name location status")
      .sort({ recordedAt: -1 })
      .limit(100);

    res.status(200).json(readings);
  } catch (error) {
    console.error("Get Sensor Readings Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Add Sensor Reading
const addSensorReading = async (req, res) => {
  try {
    const { machine, temperature, pressure, vibration } = req.body;

    // Validate Required Fields
    if (
      !machine ||
      temperature === undefined ||
      pressure === undefined ||
      vibration === undefined
    ) {
      return res.status(400).json({
        message: "Machine, temperature, pressure and vibration are required",
      });
    }

    // Convert Values to Numbers
    const temp = Number(temperature);
    const press = Number(pressure);
    const vibr = Number(vibration);

    // Validate Sensor Values
    if (
      !Number.isFinite(temp) ||
      !Number.isFinite(press) ||
      !Number.isFinite(vibr) ||
      temp < 0 ||
      press < 0 ||
      vibr < 0
    ) {
      return res.status(400).json({
        message: "Sensor values must be valid non-negative numbers",
      });
    }

    // Find Machine
    const existingMachine = await Machine.findById(machine);

    if (!existingMachine) {
      return res.status(404).json({
        message: "Machine not found",
      });
    }

    // Save Sensor Reading
    const reading = await SensorReading.create({
      machine,
      temperature: temp,
      pressure: press,
      vibration: vibr,
    });

    // Determine Machine Status
    let machineStatus = "Normal";
    let severity = null;
    let alertMessage = null;

    if (temp > 85) {
      machineStatus = "Critical";
      severity = "Critical";
      alertMessage = "Temperature exceeded critical limit";
    } else if (temp >= 70) {
      machineStatus = "Warning";
      severity = "Warning";
      alertMessage = "Temperature exceeded normal limit";
    }

    // Update Machine Status
    existingMachine.status = machineStatus;
    await existingMachine.save();

    // Duplicate Alert Prevention
    let alert = null;

    const activeAlert = await Alert.findOne({
      machine,
      alertType: "Temperature",
      status: "Active",
    }).sort({ createdAt: -1 });

    if (severity) {
      if (activeAlert) {
        // Update Existing Alert Instead of Creating Duplicate
        activeAlert.severity = severity;
        activeAlert.message = alertMessage;

        await activeAlert.save();

        alert = activeAlert;

        // Notify Existing Alert Update
        const io = req.app.get("io");

        if (io) {
          const populatedAlert = await Alert.findById(activeAlert._id)
            .populate("machine", "machineId name location");

          io.emit("alert:updated", populatedAlert);
        }
      } else {
        // Create New Alert Only When No Active Alert Exists
        alert = await Alert.create({
          machine,
          alertType: "Temperature",
          severity,
          message: alertMessage,
          status: "Active",
        });

        const io = req.app.get("io");

        if (io) {
          const populatedAlert = await Alert.findById(alert._id)
            .populate("machine", "machineId name location");

          io.emit("alert:new", populatedAlert);
          alert = populatedAlert;
        }
      }
    } else if (activeAlert) {
      // Automatically Resolve Temperature Alert When Normal
      activeAlert.status = "Resolved";
      await activeAlert.save();

      alert = activeAlert;

      const io = req.app.get("io");

      if (io) {
        const populatedAlert = await Alert.findById(activeAlert._id)
          .populate("machine", "machineId name location");

        io.emit("alert:updated", populatedAlert);
      }
    }

    // Socket.IO Real-Time Events
    const io = req.app.get("io");

    if (io) {
      const populatedReading = await SensorReading.findById(reading._id)
        .populate("machine", "machineId name location status");

      const updatedMachine = await Machine.findById(machine);

      io.emit("sensor:updated", {
        reading: populatedReading,
        machineStatus,
      });

      io.emit("machine:updated", {
        machine: updatedMachine,
      });
    }

    // Send Response
    res.status(201).json({
      message: "Sensor reading added successfully",
      reading,
      machineStatus,
      alert,
    });
  } catch (error) {
    console.error("Sensor Controller Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getSensorReadings,
  addSensorReading,
};
