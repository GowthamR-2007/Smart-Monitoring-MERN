
const InspectionChecklist = require("../models/InspectionChecklist");

// Get All Active Checklists
const getChecklists = async (req, res) => {
  try {
    const checklists = await InspectionChecklist.find({
      isActive: true,
    }).sort({ createdAt: -1 });

    res.status(200).json(checklists);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Checklist
const createChecklist = async (req, res) => {
  try {
    const { title, description, criteria } = req.body;

    if (!title || !criteria || criteria.length === 0) {
      return res.status(400).json({
        message: "Title and checklist criteria are required",
      });
    }

    const checklist = await InspectionChecklist.create({
      title,
      description,
      criteria,
    });

    res.status(201).json({
      message: "Checklist created successfully",
      checklist,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Checklist
const updateChecklist = async (req, res) => {
  try {
    const checklist = await InspectionChecklist.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!checklist) {
      return res.status(404).json({
        message: "Checklist not found",
      });
    }

    res.status(200).json({
      message: "Checklist updated successfully",
      checklist,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getChecklists,
  createChecklist,
  updateChecklist,
};
