const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const registrationController = require("../controllers/registrationController");

const router = express.Router();

router.post(
  "/:eventId/register",
  protect,
  registrationController.registerForEvent,
);

module.exports = router;
