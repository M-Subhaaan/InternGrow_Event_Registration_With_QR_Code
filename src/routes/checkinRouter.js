const express = require("express");
const checkinController = require("../controllers/checkinController");
const { protect } = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const router = express.Router();

router.post("/", protect, roleMiddleware("admin"), checkinController.checkIn);

module.exports = router;
