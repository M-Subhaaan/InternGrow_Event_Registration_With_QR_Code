const express = require("express");
const eventController = require("../controllers/eventController");
const { protect } = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const uploadEventImage = require("../middlewares/uploadMiddleware");

const { createEventValidation } = require("../validations/eventValidation");
const validate = require("../middlewares/validateMiddleware");

const router = express.Router();

router.post(
  "/",
  protect,
  roleMiddleware("admin"),
  uploadEventImage.single("image"),
  createEventValidation,
  validate,
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

router.put(
  "/:id",
  protect,
  roleMiddleware("admin"),
  eventController.updateEvent,
);

router.delete(
  "/:id",
  protect,
  roleMiddleware("admin"),
  eventController.deleteEvent,
);

module.exports = router;
