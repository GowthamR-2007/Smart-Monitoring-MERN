
const Machine = require("../models/Machine");

// Get All Machines
const getMachines = async (req, res) => {
  try {
    const machines = await Machine.find().sort({ createdAt: -1 });
    res.status(200).json(machines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Machine
const createMachine = async (req, res) => {
  try {
    const { machineId, name, location, status } = req.body;

    if (!machineId || !name || !location) {
      return res.status(400).json({
        message: "Machine ID, name and location are required",
      });
    }

    const existingMachine = await Machine.findOne({ machineId });

    if (existingMachine) {
      return res.status(409).json({
        message: "Machine ID already exists",
      });
    }

    const machine = await Machine.create({
      machineId,
      name,
      location,
      status,
    });

    res.status(201).json({
      message: "Machine created successfully",
      machine,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Machine
const updateMachine = async (req, res) => {
  try {
    const machine = await Machine.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!machine) {
      return res.status(404).json({ message: "Machine not found" });
    }

    res.status(200).json({
      message: "Machine updated successfully",
      machine,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Machine
const deleteMachine = async (req, res) => {
  try {
    const machine = await Machine.findByIdAndDelete(req.params.id);

    if (!machine) {
      return res.status(404).json({ message: "Machine not found" });
    }

    res.status(200).json({
      message: "Machine deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMachines,
  createMachine,
  updateMachine,
  deleteMachine,
};
