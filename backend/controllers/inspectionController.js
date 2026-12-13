
const Inspection = require("../models/Inspection");
const Machine = require("../models/Machine");
const User = require("../models/User");

// Get All Inspections
const getInspections = async (req, res) => {
  try {
    const inspections = await Inspection.find()
      .populate("machine", "machineId name location")
      .populate("inspector", "name email")
      .sort({ inspectedAt: -1 });

    res.status(200).json(inspections);
  } catch (error) {
    console.error("Get Inspections Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create Inspection
const createInspection = async (req, res) => {
  try {
    const {
      machine,
      inspector,
      checklistResults,
      result,
      photos,
    } = req.body;

    if (
      !machine ||
      !inspector ||
      !Array.isArray(checklistResults) ||
      !result
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Machine, inspector, checklist results and result are required",
      });
    }

    // Check Machine
    const existingMachine = await Machine.findById(machine);

    if (!existingMachine) {
      return res.status(404).json({
        success: false,
        message: "Machine not found",
      });
    }

    // Check Inspector
    const existingInspector = await User.findById(inspector);

    if (!existingInspector) {
      return res.status(404).json({
        success: false,
        message: "Inspector not found",
      });
    }

    // Create Inspection
    const inspection = await Inspection.create({
      machine,
      inspector,
      checklistResults,
      result,
      photos: photos || [],
    });

    // Get Populated Inspection
    const populatedInspection = await Inspection.findById(
      inspection._id
    )
      .populate("machine", "machineId name location")
      .populate("inspector", "name email");

    // Socket.IO Real-Time Event
    const io = req.app.get("io");

    if (io) {
      io.emit("inspection:new", populatedInspection);
    }

    res.status(201).json({
      success: true,
      message: "Inspection created successfully",
      inspection: populatedInspection,
    });
  } catch (error) {
    console.error("Create Inspection Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Inspection By ID
const getInspectionById = async (req, res) => {
  try {
    const inspection = await Inspection.findById(req.params.id)
      .populate("machine", "machineId name location")
      .populate("inspector", "name email");

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: "Inspection not found",
      });
    }

    res.status(200).json(inspection);
  } catch (error) {
    console.error("Get Inspection By ID Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getInspections,
  createInspection,
  getInspectionById,
};
