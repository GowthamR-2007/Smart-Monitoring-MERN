
const express = require("express");

const {
  getInspections,
  createInspection,
  getInspectionById,
} = require("../controllers/inspectionController");

const router = express.Router();

router.get("/", getInspections);
router.post("/", createInspection);
router.get("/:id", getInspectionById);

module.exports = router;
