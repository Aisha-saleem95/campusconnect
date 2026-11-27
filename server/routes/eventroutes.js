const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getEvents,
  createEvent,
  registerForEvent,
} = require("../controllers/eventcontroller");

router.get("/", getEvents);
router.post("/", protect, createEvent);
router.post("/:id/register", protect, registerForEvent);

module.exports = router;