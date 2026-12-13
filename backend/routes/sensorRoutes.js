
const express = require("express");

const {
  getSensorReadings,
  addSensorReading,
} = require("../controllers/sensorController");

const router = express.Router();

router.get("/", getSensorReadings);
router.post("/", addSensorReading);

module.exports = router;
