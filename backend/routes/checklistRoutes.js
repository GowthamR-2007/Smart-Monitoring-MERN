
const express = require("express");

const {
  getChecklists,
  createChecklist,
  updateChecklist,
} = require("../controllers/checklistController");

const router = express.Router();

router.get("/", getChecklists);
router.post("/", createChecklist);
router.put("/:id", updateChecklist);

module.exports = router;
